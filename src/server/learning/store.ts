import { Chess } from "chess.js";
import { withDatabase } from "@/server/db";
import { openingById } from "@/lib/openings/library";
import { positionsFor } from "@/lib/analysis/pgn-import";
import type { GameReport } from "@/lib/analysis/classify";
import { buildCoachReport, buildLearningPlan, type CoachGame } from "@/lib/coach/report";
import { streakFromDays, moscowDay } from "@/lib/puzzles/daily";

export async function awardAchievement(accountId: string, achievementId: string) {
  await withDatabase((prisma) =>
    prisma.accountAchievement.upsert({
      where: { accountId_achievementId: { accountId, achievementId } },
      create: { accountId, achievementId },
      update: {},
    }),
  );
}

export async function readOpeningBook(accountId: string) {
  return withDatabase((prisma) =>
    prisma.openingBook.findMany({ where: { accountId }, orderBy: { updatedAt: "desc" } }),
  );
}

export async function saveOpeningBook(accountId: string, lineId: string, note: string, favorite: boolean) {
  if (!openingById(lineId)) throw new Error("Такого дебюта нет.");
  await withDatabase((prisma) =>
    prisma.openingBook.upsert({
      where: { accountId_lineId: { accountId, lineId } },
      create: { accountId, lineId, note: note.slice(0, 400), favorite },
      update: { note: note.slice(0, 400), favorite, updatedAt: new Date() },
    }),
  );
  await awardAchievement(accountId, "opening-book");
}

export async function readTraining(accountId: string) {
  return withDatabase((prisma) => prisma.trainingProgress.findMany({ where: { accountId } }));
}

export async function saveTraining(accountId: string, kind: string, itemId: string, solved: boolean) {
  await withDatabase(async (prisma) => {
    const existing = await prisma.trainingProgress.findUnique({
      where: { accountId_kind_itemId: { accountId, kind, itemId } },
    });
    await prisma.trainingProgress.upsert({
      where: { accountId_kind_itemId: { accountId, kind, itemId } },
      create: { accountId, kind, itemId, solved, attempts: 1 },
      update: {
        solved: Boolean(existing?.solved || solved),
        attempts: (existing?.attempts ?? 0) + 1,
        updatedAt: new Date(),
      },
    });
  });
  if (solved) await awardAchievement(accountId, "first-training");
}

export async function refreshPuzzleAchievements(accountId: string) {
  const stats = await withDatabase(async (prisma) => {
    const [solved, daily] = await Promise.all([
      prisma.puzzleProgress.count({ where: { accountId, solved: true } }),
      prisma.puzzleDaily.findMany({ where: { accountId, solved: true }, select: { day: true } }),
    ]);
    return { solved, streak: streakFromDays(daily.map((item) => item.day), moscowDay()).best };
  });
  if (stats.solved >= 1) await awardAchievement(accountId, "first-puzzle");
  if (stats.solved >= 10) await awardAchievement(accountId, "ten-puzzles");
  if (stats.streak >= 3) await awardAchievement(accountId, "daily-streak-3");
}

function parseReport(raw: string | null): GameReport | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as GameReport;
    return Array.isArray(parsed.moves) ? parsed : null;
  } catch {
    return null;
  }
}

export async function coachForAccount(accountId: string) {
  const data = await withDatabase(async (prisma) => {
    const [games, puzzles, training, daily] = await Promise.all([
      prisma.gameHistory.findMany({ where: { accountId }, orderBy: { finishedAt: "desc" }, take: 40 }),
      prisma.puzzleProgress.findMany({ where: { accountId } }),
      prisma.trainingProgress.findMany({ where: { accountId, solved: true } }),
      prisma.puzzleDaily.findMany({ where: { accountId, solved: true }, select: { day: true } }),
    ]);
    return { games, puzzles, training, daily };
  });

  const replayFens: Record<string, string[]> = {};
  const coachGames: CoachGame[] = [];
  for (const game of data.games) {
    const moves = JSON.parse(game.movesJson) as string[];
    const analysis = parseReport(game.analysisJson);
    coachGames.push({
      id: game.id,
      outcome: game.outcome === "loss" || game.outcome === "draw" ? game.outcome : "win",
      playerColor: game.playerColor === "b" ? "b" : "w",
      moves,
      analysis,
    });
    if (analysis) {
      try {
        replayFens[game.id] = positionsFor(game.startFen, moves);
      } catch {
        replayFens[game.id] = [];
      }
    }
  }

  const report = buildCoachReport({
    games: coachGames,
    puzzlesSolved: data.puzzles.filter((row) => row.solved).length,
    puzzlesFailed: data.puzzles.filter((row) => row.failed && !row.solved).length,
    trainingSolved: data.training.length,
    dailyStreak: streakFromDays(data.daily.map((item) => item.day), moscowDay()).current,
    replayFens,
  });
  return { report, plan: buildLearningPlan(report) };
}

export function fenAfterMoves(startFen: string, moves: string[], ply: number) {
  const game = new Chess(startFen);
  for (const san of moves.slice(0, ply)) {
    if (!game.move(san)) throw new Error("Ход партии нельзя повторить.");
  }
  return game.fen();
}
