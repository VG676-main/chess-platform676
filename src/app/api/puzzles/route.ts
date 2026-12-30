import { NextResponse } from "next/server";
import { puzzles } from "@/lib/puzzles/catalog";
import { dailyPuzzleId, moscowDay } from "@/lib/puzzles/daily";
import { publicPuzzle } from "@/lib/puzzles/types";
import { getSessionAccount } from "@/server/session";
import { readPuzzleProgress } from "@/server/puzzles/progress";

export async function GET() {
  const day = moscowDay();
  const dailyId = dailyPuzzleId(day, puzzles.map((puzzle) => puzzle.id));
  const account = await getSessionAccount();
  const saved = account ? await readPuzzleProgress(account.id) : null;
  return NextResponse.json({
    ok: true,
    day,
    dailyId,
    puzzles: puzzles.map(publicPuzzle),
    signedIn: Boolean(account),
    saved,
  });
}
