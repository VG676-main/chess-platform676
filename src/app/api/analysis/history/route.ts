import { NextResponse } from "next/server";
import { analysisLevels } from "@/lib/analysis/levels";
import { getHistoryGame } from "@/server/history";
import { withDatabase } from "@/server/db";
import { ensureDatabase } from "@/server/migrate";
import { getSessionAccount } from "@/server/session";
import { awardAchievement } from "@/server/learning/store";
import { analyzeGameReport } from "@/server/analysis/game";
import { importPgn } from "@/lib/analysis/pgn-import";

export const maxDuration = 300;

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
  const body = (await request.json().catch(() => null)) as { id?: unknown; level?: unknown } | null;
  if (!body || typeof body.id !== "string" || typeof body.level !== "string" || !(body.level in analysisLevels)) {
    return NextResponse.json({ ok: false, message: "Нужны партия и уровень разбора." }, { status: 400 });
  }
  await ensureDatabase();
  const row = await withDatabase((prisma) =>
    prisma.gameHistory.findUnique({
      where: { id: body.id as string },
      select: { accountId: true, pgn: true },
    }),
  );
  if (!row || row.accountId !== session.id) {
    return NextResponse.json({ ok: false, message: "Сохранить разбор может только владелец партии." }, { status: 403 });
  }

  try {
    const imported = importPgn(row.pgn);
    const analysis = await analyzeGameReport(imported.startFen, imported.moves, body.level);
    const encoded = JSON.stringify(analysis);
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
    return NextResponse.json({ ok: true, analysis, level: body.level });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Движок не смог сохранить разбор.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
