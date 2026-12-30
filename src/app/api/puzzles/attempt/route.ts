import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { puzzleById, puzzleIds } from "@/lib/puzzles/catalog";
import { acceptsEngineGoal, nextSolutionMove, playUserMove, replay } from "@/lib/puzzles/check";
import { dailyPuzzleId, moscowDay } from "@/lib/puzzles/daily";
import { sideToMove, speedLimitMs } from "@/lib/puzzles/types";
import { analyzeFen, disposeAnalysisEngine } from "@/server/analysis/run";
import { getSessionAccount } from "@/server/session";
import { savePuzzleResult } from "@/server/puzzles/progress";
import { refreshPuzzleAchievements } from "@/server/learning/store";

type Body = {
  puzzleId?: unknown;
  sans?: unknown;
  move?: { from?: unknown; to?: unknown; promotion?: unknown };
  mode?: unknown;
  timeMs?: unknown;
  daily?: unknown;
  reveal?: unknown;
  fail?: unknown;
};

function solverMoves(solution: string[]) {
  return solution.filter((_, index) => index % 2 === 0).length;
}

async function finish(accountId: string | null, puzzleId: string, solved: boolean, mode: string, timeMs: number | null, daily: boolean) {
  if (!accountId) return;
  await savePuzzleResult({
    accountId,
    puzzleId,
    solved,
    mode,
    timeMs,
    daily,
    day: moscowDay(),
  });
  if (solved) await refreshPuzzleAchievements(accountId);
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Body | null;
  if (!body || typeof body.puzzleId !== "string") {
    return NextResponse.json({ ok: false, message: "Нужна задача." }, { status: 400 });
  }
  const puzzle = puzzleById(body.puzzleId);
  if (!puzzle) return NextResponse.json({ ok: false, message: "Такой задачи нет." }, { status: 404 });

  const mode = body.mode === "speed" ? "speed" : "untimed";
  const timeMs = typeof body.timeMs === "number" && Number.isFinite(body.timeMs) ? Math.max(0, Math.round(body.timeMs)) : null;
  const daily = body.daily === true && dailyPuzzleId(moscowDay(), puzzleIds()) === puzzle.id;
  const account = await getSessionAccount();
  const sans = Array.isArray(body.sans) ? body.sans.filter((item): item is string => typeof item === "string").slice(0, 16) : [];

  if (body.reveal === true) {
    await finish(account?.id ?? null, puzzle.id, false, mode, timeMs, daily);
    return NextResponse.json({
      ok: true,
      status: "revealed",
      solution: puzzle.solution,
      explanation: puzzle.explanation,
      continuation: puzzle.continuation,
    });
  }

  if (body.fail === true || (mode === "speed" && timeMs != null && timeMs > speedLimitMs(puzzle.difficulty))) {
    await finish(account?.id ?? null, puzzle.id, false, mode, timeMs, daily);
    return NextResponse.json({ ok: true, status: "wrong", message: "Время вышло. Задачу можно решить ещё раз." });
  }

  if (!body.move || typeof body.move.from !== "string" || typeof body.move.to !== "string") {
    return NextResponse.json({ ok: false, message: "Нужен ход." }, { status: 400 });
  }

  let board: Chess;
  try {
    board = replay(puzzle.fen, sans);
  } catch {
    return NextResponse.json({ ok: false, message: "Ходы задачи записаны неверно." }, { status: 400 });
  }
  if (board.turn() !== sideToMove(puzzle.fen)) {
    return NextResponse.json({ ok: false, message: "Сейчас ход соперника уже сделан." }, { status: 400 });
  }

  const played = playUserMove(puzzle.fen, sans, {
    from: body.move.from,
    to: body.move.to,
    promotion: typeof body.move.promotion === "string" ? body.move.promotion : undefined,
  });
  if (!played) return NextResponse.json({ ok: false, message: "Так пойти нельзя." }, { status: 400 });

  const nextSans = [...sans, played.san];
  const expected = nextSolutionMove(puzzle, sans.length);
  let accepted = played.san === expected || played.game.isCheckmate();

  if (!accepted) {
    try {
      const analysis = await analyzeFen(played.game.fen(), puzzle.goal === "mate" ? "standard" : "quick");
      accepted = acceptsEngineGoal(puzzle, played.game.fen(), analysis.score, nextSans);
      if (accepted && !played.game.isCheckmate() && puzzle.goal !== "defend") {
        const reply = analysis.lines[0]?.san[0];
        if (reply) {
          played.game.move(reply);
          nextSans.push(reply);
        }
      }
    } catch (error) {
      await disposeAnalysisEngine();
      const message = error instanceof Error ? error.message : "Движок не смог проверить ход.";
      return NextResponse.json({ ok: false, message }, { status: 400 });
    }
  } else if (!played.game.isCheckmate()) {
    const reply = nextSolutionMove(puzzle, nextSans.length);
    if (reply && played.game.turn() !== sideToMove(puzzle.fen)) {
      const moved = played.game.move(reply);
      if (moved) nextSans.push(moved.san);
    }
  }

  if (!accepted) {
    await finish(account?.id ?? null, puzzle.id, false, mode, timeMs, daily);
    return NextResponse.json({
      ok: true,
      status: "wrong",
      fen: replay(puzzle.fen, sans).fen(),
      message: "Этот ход не решает задачу. Можно попробовать ещё раз.",
    });
  }

  const userMoves = nextSans.filter((_, index) => index % 2 === 0).length;
  const solved =
    played.game.isCheckmate() ||
    (puzzle.goal === "defend" && userMoves >= 1) ||
    (puzzle.goal !== "mate" && userMoves >= solverMoves(puzzle.solution) && played.game.turn() !== sideToMove(puzzle.fen)) ||
    (puzzle.goal !== "mate" && userMoves >= solverMoves(puzzle.solution) && nextSans.length >= puzzle.solution.length);

  if (solved) {
    await finish(account?.id ?? null, puzzle.id, true, mode, timeMs, daily);
    return NextResponse.json({
      ok: true,
      status: "solved",
      fen: played.game.fen(),
      sans: nextSans,
      san: played.san,
      explanation: puzzle.explanation,
      continuation: puzzle.continuation,
      solution: puzzle.solution,
    });
  }

  return NextResponse.json({
    ok: true,
    status: "continue",
    fen: played.game.fen(),
    sans: nextSans,
    san: played.san,
  });
}
