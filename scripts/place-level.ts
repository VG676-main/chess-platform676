import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Chess } from "chess.js";
import { chooseBotMove } from "../src/server/bots/choose";
import { createEngine, disposeEngine, type StockfishEngine } from "../src/server/engine/stockfish";
import type { CalibrationFile } from "../src/lib/bots/calibration";

const calibrationPath = path.join(process.cwd(), "src", "lib", "bots", "calibration.json");

function eloFromScore(opponentElo: number, score: number, games: number) {
  const safe = Math.min(0.99, Math.max(0.01, score / games));
  return Math.max(100, Math.round(opponentElo - 400 * Math.log10(1 / safe - 1)));
}

async function botMove(engine: StockfishEngine, fen: string, elo: number, historyLength: number) {
  const chosen = await chooseBotMove({
    fen,
    historyLength,
    elo,
    archetype: "universal",
    characterId: `place-${elo}`,
    preferredFamilies: ["italian", "queens-gambit"],
    useBook: false,
    search: (request) => engine.search(request),
  });
  return chosen.uci;
}

async function main() {
  const target = Number(process.env.PLACE_TARGET);
  const opponent = Number(process.env.PLACE_OPPONENT);
  const games = Number(process.env.CALIBRATION_GAMES ?? 6);
  const file = JSON.parse(await readFile(calibrationPath, "utf8")) as CalibrationFile;
  const opponentRow = file.levels.find((level) => level.targetElo === opponent);
  if (!opponentRow) throw new Error(`No measured opponent ${opponent}`);

  let score = 0;
  for (let index = 0; index < games; index += 1) {
    const targetEngine = createEngine();
    const opponentEngine = createEngine();
    const targetWhite = index % 2 === 0;
    const board = new Chess();
    let targetScore = 0.5;
    try {
      for (let ply = 0; ply < 140; ply += 1) {
        if (board.isCheckmate()) {
          const winnerWhite = board.turn() === "b";
          targetScore = winnerWhite === targetWhite ? 1 : 0;
          break;
        }
        if (board.isDraw() || board.isStalemate() || board.isInsufficientMaterial()) break;
        const targetTurn = (board.turn() === "w") === targetWhite;
        const uci = targetTurn
          ? await botMove(targetEngine, board.fen(), target, board.history().length)
          : await botMove(opponentEngine, board.fen(), opponent, board.history().length);
        const played = board.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci.length > 4 ? uci[4] : undefined,
        });
        if (!played) throw new Error(`Illegal move ${uci}`);
      }
    } finally {
      await targetEngine.dispose();
      await opponentEngine.dispose();
    }
    score += targetScore;
    console.log(`game ${index + 1}/${games}: ${targetScore} (running ${score})`);
  }

  const measuredElo = eloFromScore(opponentRow.measuredElo, score, games);
  const row = file.levels.find((level) => level.targetElo === target);
  const next = {
    targetElo: target,
    measuredElo,
    games,
    score,
    opponentElo: opponentRow.measuredElo,
    method: `vs-${opponent}`,
  };
  if (row) Object.assign(row, next);
  else file.levels.push(next);
  file.levels.sort((a, b) => a.targetElo - b.targetElo);
  file.calibratedAt = new Date().toISOString();
  await writeFile(calibrationPath, `${JSON.stringify(file, null, 2)}\n`);
  console.log(`measured ${measuredElo}`);
  await disposeEngine();
}

main().catch(async (error) => {
  console.error(error);
  await disposeEngine();
  process.exit(1);
});
