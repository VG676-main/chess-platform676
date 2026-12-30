import { NextResponse } from "next/server";
import { drills, publicDrill } from "@/lib/training/drills";
import { getSessionAccount } from "@/server/session";
import { readTraining } from "@/server/learning/store";

export async function GET() {
  const account = await getSessionAccount();
  const progress = account ? await readTraining(account.id) : [];
  return NextResponse.json({
    ok: true,
    signedIn: Boolean(account),
    drills: drills.map(publicDrill),
    progress: progress.map((row) => ({ kind: row.kind, itemId: row.itemId, solved: row.solved, attempts: row.attempts })),
  });
}
