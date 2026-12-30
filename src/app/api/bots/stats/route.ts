import { NextResponse } from "next/server";
import { requireBotAccount } from "@/server/bot-http";
import { botStatsForAccount } from "@/server/bot-games";

export async function GET() {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  return NextResponse.json({ ok: true, stats: await botStatsForAccount(auth.session.id) });
}
