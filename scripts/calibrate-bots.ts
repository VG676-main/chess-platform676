import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Chess } from "chess.js";
import { chooseBotMove } from "../src/server/bots/choose";
import { createEngine, disposeEngine, type StockfishEngine } from "../src/server/engine/stockfish";
import type { CalibrationFile, CalibrationLevel } from "../src/lib/bots/calibration";

const calibrationPath = path.join(process.cwd(), "src", "lib", "bots", "calibration.json");
const gameConcurrency = Math.max(1, Number(process.env.CALIBRATION_CONCURRENCY ?? 2));
let activeGames = 0;
const gameWaiters: Array<() => void> = [];

async function acquireGameSlot() {
  while (activeGames >= gameConcurrency) {
    await new Promise<void>((resolve) => gameWaiters.push(resolve));
  }
  activeGames += 1;
}

function releaseGameSlot() {
  activeGames -= 1;
  gameWaiters.shift()?.();
}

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
    characterId: `cal-${elo}`,
    preferredFamilies: ["italian", "queens-gambit"],
    useBook: false,
    search: (request) => engine.search(request),
  });
  return chosen.uci;
}

async function anchorMove(engine: StockfishEngine, fen: string, uciElo: number) {
  const result = await engine.search({
    fen,
    skill: 20,
    limitStrength: true,
    uciElo,
    depth: 16,
    movetimeMs: 900,
    multiPv: 1,
  });
  if (!result.bestmove) throw new Error("Anchor engine returned no move");
  return result.bestmove;
}

async function playOneGame(
  botElo: number,
  opponent: { kind: "uci"; elo: number } | { kind: "bot"; elo: number },
  index: number,
) {
  await acquireGameSlot();
  const bot = createEngine();
  const other = createEngine();
  const botWhite = index % 2 === 0;
  const board = new Chess();
  let result = 0.5;
  try {
    for (let ply = 0; ply < 140; ply += 1) {
      if (board.isCheckmate()) {
        result = board.turn() === "w" ? (botWhite ? 0 : 1) : botWhite ? 1 : 0;
        break;
      }
      if (board.isDraw() || board.isStalemate() || board.isInsufficientMaterial()) {
        result = 0.5;
        break;
      }
      const botTurn = (board.turn() === "w") === botWhite;
      const uci = botTurn
        ? await botMove(bot, board.fen(), botElo, board.history().length)
        : opponent.kind === "uci"
          ? await anchorMove(other, board.fen(), opponent.elo)
          : await botMove(other, board.fen(), opponent.elo, board.history().length);
      const played = board.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined,
      });
      if (!played) throw new Error(`Illegal move ${uci}`);
      if (ply === 139) result = 0.5;
    }
  } finally {
    await bot.dispose();
    await other.dispose();
    releaseGameSlot();
  }
  return result;
}

async function mapPool<T>(items: T[], limit: number, worker: (item: T) => Promise<number>) {
  const results = new Array<number>(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index]!);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
  return results;
}

async function matchScore(
  botElo: number,
  opponent: { kind: "uci"; elo: number } | { kind: "bot"; elo: number },
  games: number,
) {
  const indexes = Array.from({ length: games }, (_, index) => index);
  let finished = 0;
  let score = 0;
  const results = await mapPool(indexes, gameConcurrency, async (index) => {
    const result = await playOneGame(botElo, opponent, index);
    finished += 1;
    score += result;
    console.log(`  game ${index + 1}/${games}: ${result} (finished ${finished}, running ${score})`);
    return result;
  });
  return results.reduce((sum, value) => sum + value, 0);
}

async function readExisting(): Promise<CalibrationLevel[]> {
  try {
    const raw = JSON.parse(await readFile(calibrationPath, "utf8")) as CalibrationFile;
    return Array.isArray(raw.levels) ? raw.levels : [];
  } catch {
    return [];
  }
}

let saveQueue = Promise.resolve();

function save(levels: CalibrationLevel[]) {
  const snapshot = [...levels];
  saveQueue = saveQueue.then(async () => {
    const file: CalibrationFile = {
      engine: "Stockfish 19 WASM single",
      calibratedAt: new Date().toISOString(),
      note: "Рейтинги приблизительные. Они получены из партий против Stockfish с ограничением силы и внутренней лестницы слабых уровней. Это не рейтинг Chess.com и не рейтинг ФИДЕ.",
      levels: snapshot.sort((a, b) => a.targetElo - b.targetElo),
    };
    await writeFile(calibrationPath, `${JSON.stringify(file, null, 2)}\n`);
  });
  return saveQueue;
}

async function measureStrong(target: number) {
  const anchor = Math.max(1320, Math.min(2500, target === 1200 || target === 1300 ? 1320 : target));
  const games = Number(process.env.CALIBRATION_GAMES ?? 4);
  let score = await matchScore(target, { kind: "uci", elo: anchor }, games);
  let opponentElo = anchor;
  if (score / games >= 0.85 && anchor < 2500) {
    opponentElo = Math.min(2500, anchor + 200);
    score = await matchScore(target, { kind: "uci", elo: opponentElo }, games);
  } else if (score / games <= 0.15 && anchor > 1320) {
    opponentElo = Math.max(1320, anchor - 200);
    score = await matchScore(target, { kind: "uci", elo: opponentElo }, games);
  } else if (score / games <= 0.15 && target < 1320) {
    return {
      targetElo: target,
      measuredElo: 0,
      games,
      score,
      opponentElo: anchor,
      method: "needs-ladder",
    };
  }
  return {
    targetElo: target,
    measuredElo: eloFromScore(opponentElo, score, games),
    games,
    score,
    opponentElo,
    method: `uci-${opponentElo}`,
  } satisfies CalibrationLevel;
}

async function main() {
  const only = process.env.CALIBRATION_LEVELS?.split(",").map((item) => Number(item.trim())).filter(Boolean);
  const levels = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500];
  const measured = new Map<number, CalibrationLevel>();
  if (process.env.CALIBRATION_RESUME === "1") {
    for (const level of await readExisting()) measured.set(level.targetElo, level);
  }
  const selected = only?.length ? levels.filter((level) => only.includes(level)) : levels;
  const strong = [
    ...selected.filter((level) => level >= 1300 && !measured.has(level)).sort((a, b) => a - b),
    ...selected.filter((level) => level === 1200 && !measured.has(level)),
  ];
  const weak = selected.filter((level) => level < 1200 && !measured.has(level)).sort((a, b) => b - a);

  console.log(`Parallel games: ${gameConcurrency}`);
  if (process.env.CALIBRATION_RESUME !== "1") await save([]);
  for (const target of strong) {
    console.log(`Calibrating ${target}`);
    let row = await measureStrong(target);
    if (row.method === "needs-ladder") {
      const stronger = target + 100;
      const opponentElo = measured.get(stronger)?.measuredElo ?? stronger;
      const games = Number(process.env.CALIBRATION_GAMES ?? 4);
      const score = await matchScore(target, { kind: "bot", elo: stronger }, games);
      row = {
        targetElo: target,
        measuredElo: eloFromScore(opponentElo, score, games),
        games,
        score,
        opponentElo,
        method: `ladder-${stronger}`,
      };
    }
    measured.set(target, row);
    await save([...measured.values()]);
    console.log(`  measured ${row.measuredElo}`);
  }

  for (const target of weak) {
    console.log(`Calibrating ${target}`);
    const stronger = target + 100;
    const opponentElo = measured.get(stronger)?.measuredElo ?? stronger;
    const games = Number(process.env.CALIBRATION_GAMES ?? 4);
    const score = await matchScore(target, { kind: "bot", elo: stronger }, games);
    const row = {
      targetElo: target,
      measuredElo: eloFromScore(opponentElo, score, games),
      games,
      score,
      opponentElo,
      method: `ladder-${stronger}`,
    } satisfies CalibrationLevel;
    measured.set(target, row);
    await save([...measured.values()]);
    console.log(`  measured ${row.measuredElo}`);
  }

  await save([...measured.values()]);
  await disposeEngine();
}

main().catch(async (error) => {
  console.error(error);
  await disposeEngine();
  process.exit(1);
});
