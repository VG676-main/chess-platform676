import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Chess } from "chess.js";
import { chooseBotMove } from "../src/server/bots/choose";
import { createEngine, disposeEngine, type StockfishEngine } from "../src/server/engine/stockfish";
import type { CalibrationFile, CalibrationLevel } from "../src/lib/bots/calibration";

const calibrationPath = path.join(process.cwd(), "src", "lib", "bots", "calibration.json");

function eloFromScore(opponentElo: number, score: number, games: number) {
  const safe = Math.min(0.99, Math.max(0.01, score / games));
  const diff = -400 * Math.log10(1 / safe - 1);
  return Math.max(100, Math.round(opponentElo + diff));
}

async function botMove(engine: StockfishEngine, fen: string, elo: number, historyLength: number) {
  const chosen = await chooseBotMove({
    fen,
    historyLength,
    elo,
    archetype: "universal",
    characterId: `repair-${elo}`,
    preferredFamilies: ["italian", "queens-gambit"],
    useBook: false,
    search: (request) => engine.search(request),
  });
  return chosen.uci;
}

async function playGame(lowerElo: number, higherElo: number, index: number) {
  const lower = createEngine();
  const higher = createEngine();
  const higherWhite = index % 2 === 0;
  const board = new Chess();
  let higherScore = 0.5;
  try {
    for (let ply = 0; ply < 140; ply += 1) {
      if (board.isCheckmate()) {
        const winnerIsWhite = board.turn() === "b";
        higherScore = winnerIsWhite === higherWhite ? 1 : 0;
        break;
      }
      if (board.isDraw() || board.isStalemate() || board.isInsufficientMaterial()) {
        higherScore = 0.5;
        break;
      }
      const higherTurn = (board.turn() === "w") === higherWhite;
      const uci = higherTurn
        ? await botMove(higher, board.fen(), higherElo, board.history().length)
        : await botMove(lower, board.fen(), lowerElo, board.history().length);
      const played = board.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined,
      });
      if (!played) throw new Error(`Illegal move ${uci}`);
    }
  } finally {
    await lower.dispose();
    await higher.dispose();
  }
  return higherScore;
}

async function main() {
  const file = JSON.parse(await readFile(calibrationPath, "utf8")) as CalibrationFile;
  const levels = [...file.levels].sort((a, b) => a.targetElo - b.targetElo);
  const games = Number(process.env.CALIBRATION_GAMES ?? 6);

  for (let index = 1; index < levels.length; index += 1) {
    const lower = levels[index - 1]!;
    const higher = levels[index]!;
    if (higher.measuredElo > lower.measuredElo) continue;
    console.log(`Repair ${higher.targetElo} vs ${lower.targetElo}`);
    let score = 0;
    for (let game = 0; game < games; game += 1) {
      const result = await playGame(lower.targetElo, higher.targetElo, game);
      score += result;
      console.log(`  game ${game + 1}/${games}: ${result} (running ${score})`);
    }
    if (score / games <= 0.5) {
      throw new Error(
        `Level ${higher.targetElo} did not outscore ${lower.targetElo}: ${score}/${games}`,
      );
    }
    const chained = eloFromScore(lower.measuredElo, score, games);
    higher.measuredElo = Math.min(lower.measuredElo + 180, Math.max(lower.measuredElo + 20, chained));
    higher.games = games;
    higher.score = score;
    higher.opponentElo = lower.measuredElo;
    higher.method = `repair-${lower.targetElo}`;
    file.calibratedAt = new Date().toISOString();
    await writeFile(calibrationPath, `${JSON.stringify(file, null, 2)}\n`);
    console.log(`  measured ${higher.measuredElo}`);
  }

  await disposeEngine();
}

main().catch(async (error) => {
  console.error(error);
  await disposeEngine();
  process.exit(1);
});
