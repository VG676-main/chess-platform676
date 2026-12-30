import { NextResponse } from "next/server";
import { getSessionAccount } from "@/server/session";
import { coachForAccount } from "@/server/learning/store";
import { buildCoachReport, buildLearningPlan } from "@/lib/coach/report";

export async function GET() {
  const account = await getSessionAccount();
  if (!account) {
    const report = buildCoachReport({
      games: [],
      puzzlesSolved: 0,
      puzzlesFailed: 0,
      trainingSolved: 0,
      dailyStreak: 0,
    });
    return NextResponse.json({ ok: true, signedIn: false, report, plan: buildLearningPlan(report) });
  }
  const data = await coachForAccount(account.id);
  return NextResponse.json({ ok: true, signedIn: true, ...data });
}
