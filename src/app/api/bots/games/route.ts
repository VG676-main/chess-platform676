import { NextResponse } from "next/server";
import { requireBotAccount } from "@/server/bot-http";
import { createBotGame, listBotGames } from "@/server/bot-games";

export async function GET() {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  const games = await listBotGames(auth.session.id);
  return NextResponse.json({ ok: true, games });
}

export async function POST(request: Request) {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  const body = (await request.json().catch(() => null)) as {
    mode?: string;
    characterId?: string;
    elo?: number;
    color?: string;
    fen?: string;
    clock?: string;
    seriesWins?: number;
    seriesId?: string;
    tournamentId?: string;
  } | null;

  try {
    const result = await createBotGame(auth.session, {
      mode: body?.mode,
      characterId: body?.characterId,
      elo: typeof body?.elo === "number" ? body.elo : undefined,
      color: body?.color,
      fen: body?.fen,
      clock: body?.clock,
      seriesWins: body?.seriesWins,
      seriesId: body?.seriesId,
      tournamentId: body?.tournamentId,
    });
    if (!result.ok) {
      return NextResponse.json({ ok: false, message: result.message }, { status: result.status });
    }
    return NextResponse.json({ ok: true, game: result.game });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Бот не смог начать партию.";
    return NextResponse.json({ ok: false, message }, { status: 503 });
  }
}
