import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Chess } from "chess.js";
import { chooseBotMove } from "../src/server/bots/choose";
import { createEngine, disposeEngine, type StockfishEngine } from "../src/server/engine/stockfish";
import type { CalibrationFile } from "../src/lib/bots/calibration";

const calibrationPath = path.join(process.cwd(), "src", "lib", "bots", "calibration.json");

function eloFromScore(opponentElo: number, score: number, games: number) {
  const safe = Math.min(0.99, Math.max(0.01, score / games));
  return Math.round(opponentElo - 400 * Math.log10(1 / safe - 1));
}

async function botMove(engine: StockfishEngine, fen: string, elo: number, historyLength: number) {
  const chosen = await chooseBotMove({
    fen,
    historyLength,
    elo,
    archetype: "universal",
    characterId: `weak-${elo}`,
    preferredFamilies: ["italian", "london"],
    useBook: false,
    search: (request) => engine.search(request),
  });
  return chosen.uci;
}

async function playGame(lowerElo: number, upperElo: number, index: number) {
  const lower = createEngine();
  const upper = createEngine();
  const lowerWhite = index % 2 === 0;
  const board = new Chess();
  let lowerScore = 0.5;
  try {
    for (let ply = 0; ply < 160; ply += 1) {
      if (board.isCheckmate()) {
        const winnerWhite = board.turn() === "b";
        lowerScore = winnerWhite === lowerWhite ? 1 : 0;
        break;
      }
      if (board.isDraw() || board.isStalemate() || board.isInsufficientMaterial()) break;
      if (ply === 100) {
        const judged = await lower.search({
          fen: board.fen(),
          skill: 20,
          limitStrength: false,
          uciElo: null,
          depth: 10,
          movetimeMs: 200,
          multiPv: 1,
        });
        const line = judged.lines[0];
        const raw = line?.mate != null ? (line.mate > 0 ? 800 : -800) : (line?.scoreCp ?? 0);
        const lowerToMove = (board.turn() === "w") === lowerWhite;
        const lowerCp = lowerToMove ? raw : -raw;
        lowerScore = lowerCp >= 180 ? 1 : lowerCp <= -180 ? 0 : 0.5;
        break;
      }
      const lowerTurn = (board.turn() === "w") === lowerWhite;
      const uci = lowerTurn
        ? await botMove(lower, board.fen(), lowerElo, board.history().length)
        : await botMove(upper, board.fen(), upperElo, board.history().length);
      const played = board.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined,
      });
      if (!played) throw new Error(`Illegal move ${uci}`);
    }
  } finally {
    await lower.dispose();
    await upper.dispose();
  }
  console.log(`    plies ${board.history().length} over ${board.isGameOver()}`);
  return lowerScore;
}

async function main() {
  const games = Number(process.env.CALIBRATION_GAMES ?? 6);
  const file = JSON.parse(await readFile(calibrationPath, "utf8")) as CalibrationFile;
  const anchor = file.levels.find((level) => level.targetElo === 1200);
  if (!anchor) throw new Error("Level 1200 is missing");

  const start = Number(process.env.PLACE_FROM ?? 1100);
  for (let target = start; target >= 100; target -= 100) {
    const upperTarget = target + 100;
    const upper = target === 1100 ? anchor : file.levels.find((level) => level.targetElo === upperTarget);
    if (!upper) throw new Error(`Missing upper level ${upperTarget}`);
    console.log(`Place ${target} vs ${upperTarget}`);
    let score = 0;
    for (let game = 0; game < games; game += 1) {
      const result = await playGame(target, upperTarget, game);
      score += result;
      console.log(`  game ${game + 1}/${games}: ${result} (running ${score})`);
    }
    if (score / games >= 0.5) {
      throw new Error(`Level ${target} did not lose to ${upperTarget}: ${score}/${games}`);
    }
    let measured = score / games < 0.2
      ? upper.measuredElo - 90
      : eloFromScore(upper.measuredElo, score, games);
    measured = Math.max(100, measured);
    if (measured >= upper.measuredElo) measured = Math.max(100, upper.measuredElo - 25);
    const row = {
      targetElo: target,
      measuredElo: measured,
      games,
      score,
      opponentElo: upper.measuredElo,
      method: `ladder-${upperTarget}`,
    };
    file.levels = file.levels.filter((level) => level.targetElo !== target);
    file.levels.push(row);
    file.levels.sort((a, b) => a.targetElo - b.targetElo);
    file.calibratedAt = new Date().toISOString();
    await writeFile(calibrationPath, `${JSON.stringify(file, null, 2)}\n`);
    console.log(`  measured ${measured}`);
  }

  await disposeEngine();
}

main().catch(async (error) => {
  console.error(error);
  await disposeEngine();
  process.exit(1);
});
