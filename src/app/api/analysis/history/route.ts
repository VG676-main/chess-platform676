import { NextResponse } from "next/server";
import { getHistoryGame } from "@/server/history";
import { withDatabase } from "@/server/db";
import { ensureDatabase } from "@/server/migrate";
import { getSessionAccount } from "@/server/session";
import { awardAchievement } from "@/server/learning/store";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, message: "Нужна партия." }, { status: 400 });
  const session = await getSessionAccount();
  const result = await getHistoryGame(id, session?.id ?? null);
  if (!result.ok) return NextResponse.json({ ok: false, message: result.message }, { status: result.status });
  await ensureDatabase();
  const saved = await withDatabase((prisma) =>
    prisma.gameHistory.findUnique({
      where: { id },
      select: { analysisJson: true, analysisLevel: true, accountId: true },
    }),
  );
  return NextResponse.json({
    ok: true,
    pgn: result.game.pgn,
    whiteName: result.game.whiteName,
    blackName: result.game.blackName,
    owner: Boolean(session && saved?.accountId === session.id),
    analysis: saved?.analysisJson ? JSON.parse(saved.analysisJson) : null,
    level: saved?.analysisLevel ?? null,
  });
}

export async function PUT(request: Request) {
  const session = await getSessionAccount();
  if (!session) return NextResponse.json({ ok: false, message: "Нужно войти." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { id?: unknown; level?: unknown; analysis?: unknown } | null;
  if (!body || typeof body.id !== "string" || typeof body.level !== "string" || !body.analysis) {
    return NextResponse.json({ ok: false, message: "Нужен готовый разбор." }, { status: 400 });
  }
  await ensureDatabase();
  const row = await withDatabase((prisma) =>
    prisma.gameHistory.findUnique({
      where: { id: body.id as string },
      select: { accountId: true },
    }),
  );
  if (!row || row.accountId !== session.id) {
    return NextResponse.json({ ok: false, message: "Сохранить разбор может только владелец партии." }, { status: 403 });
  }
  const encoded = JSON.stringify(body.analysis);
  if (encoded.length > 400_000) {
    return NextResponse.json({ ok: false, message: "Разбор слишком большой." }, { status: 400 });
  }
  await withDatabase((prisma) =>
    prisma.gameHistory.update({
      where: { id: body.id as string },
      data: {
        analysisJson: encoded,
        analysisLevel: body.level as string,
        analysisUpdatedAt: new Date(),
      },
    }),
  );
  await awardAchievement(session.id, "first-analysis");
  return NextResponse.json({ ok: true });
}
