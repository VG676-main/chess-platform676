import { NextResponse } from "next/server";
import { requireBotAccount } from "@/server/bot-http";
import { listTournaments, startTournament } from "@/server/bot-games";
import { tournaments } from "@/lib/bots/tournaments";

export async function GET() {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  const progress = await listTournaments(auth.session.id);
  return NextResponse.json({ ok: true, tournaments, progress });
}

export async function POST(request: Request) {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  const body = (await request.json().catch(() => null)) as { level?: string } | null;
  const result = await startTournament(auth.session.id, body?.level ?? "");
  if (!result.ok) {
    return NextResponse.json({ ok: false, message: result.message }, { status: result.status });
  }
  return NextResponse.json({ ok: true, tournament: result.tournament });
}
