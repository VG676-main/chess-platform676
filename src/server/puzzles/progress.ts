import { randomUUID } from "node:crypto";
import { withDatabase } from "@/server/db";
import { earnedRewards, moscowDay, streakFromDays } from "@/lib/puzzles/daily";

export type ProgressRow = {
  puzzleId: string;
  solved: boolean;
  failed: boolean;
  attempts: number;
  bestTimeMs: number | null;
  lastMode: string;
};

export async function readPuzzleProgress(accountId: string) {
  return withDatabase(async (prisma) => {
    const [rows, daily] = await Promise.all([
      prisma.puzzleProgress.findMany({ where: { accountId }, orderBy: { updatedAt: "desc" } }),
      prisma.puzzleDaily.findMany({ where: { accountId }, orderBy: { day: "asc" } }),
    ]);
    const solvedDays = daily.filter((item) => item.solved).map((item) => item.day);
    const today = moscowDay();
    const streak = streakFromDays(solvedDays, today);
    const solved = rows.filter((row) => row.solved);
    const failed = rows.filter((row) => row.failed && !row.solved);
    const times = solved.map((row) => row.bestTimeMs).filter((value): value is number => value != null);
    return {
      today,
      progress: rows.map((row) => ({
        puzzleId: row.puzzleId,
        solved: row.solved,
        failed: row.failed,
        attempts: row.attempts,
        bestTimeMs: row.bestTimeMs,
        lastMode: row.lastMode,
      })),
      daily: daily.map((item) => ({
        day: item.day,
        puzzleId: item.puzzleId,
        solved: item.solved,
        attempts: item.attempts,
        timeMs: item.timeMs,
        mode: item.mode,
      })),
      stats: {
        solved: solved.length,
        failed: failed.length,
        attempts: rows.reduce((sum, row) => sum + row.attempts, 0),
        bestTimeMs: times.length ? Math.min(...times) : null,
        currentStreak: streak.current,
        bestStreak: streak.best,
      },
      rewards: earnedRewards(streak.best),
      retry: failed.map((row) => row.puzzleId),
    };
  });
}

export async function savePuzzleResult(input: {
  accountId: string;
  puzzleId: string;
  solved: boolean;
  mode: string;
  timeMs: number | null;
  daily: boolean;
  day: string;
}) {
  await withDatabase(async (prisma) => {
    const existing = await prisma.puzzleProgress.findUnique({
      where: { accountId_puzzleId: { accountId: input.accountId, puzzleId: input.puzzleId } },
    });
    const bestTimeMs =
      input.solved && input.timeMs != null
        ? Math.min(existing?.bestTimeMs ?? input.timeMs, input.timeMs)
        : (existing?.bestTimeMs ?? null);
    await prisma.puzzleProgress.upsert({
      where: { accountId_puzzleId: { accountId: input.accountId, puzzleId: input.puzzleId } },
      create: {
        id: randomUUID(),
        accountId: input.accountId,
        puzzleId: input.puzzleId,
        solved: input.solved,
        failed: !input.solved,
        attempts: 1,
        bestTimeMs: input.solved ? input.timeMs : null,
        lastMode: input.mode,
        solvedAt: input.solved ? new Date() : null,
      },
      update: {
        solved: existing?.solved || input.solved,
        failed: input.solved ? false : true,
        attempts: (existing?.attempts ?? 0) + 1,
        bestTimeMs,
        lastMode: input.mode,
        updatedAt: new Date(),
        solvedAt: input.solved ? new Date() : existing?.solvedAt ?? null,
      },
    });

    if (!input.daily) return;
    const current = await prisma.puzzleDaily.findUnique({
      where: { accountId_day: { accountId: input.accountId, day: input.day } },
    });
    await prisma.puzzleDaily.upsert({
      where: { accountId_day: { accountId: input.accountId, day: input.day } },
      create: {
        accountId: input.accountId,
        day: input.day,
        puzzleId: input.puzzleId,
        solved: input.solved,
        attempts: 1,
        timeMs: input.solved ? input.timeMs : null,
        mode: input.mode,
        solvedAt: input.solved ? new Date() : null,
      },
      update: {
        puzzleId: input.puzzleId,
        solved: current?.solved || input.solved,
        attempts: (current?.attempts ?? 0) + 1,
        timeMs: input.solved ? input.timeMs : current?.timeMs ?? null,
        mode: input.mode,
        solvedAt: input.solved ? new Date() : current?.solvedAt ?? null,
      },
    });
  });
}
