import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { getSessionAccount } from "@/server/session";
import { coachForAccount, saveTraining } from "@/server/learning/store";

export async function POST(request: Request) {
  const account = await getSessionAccount();
  if (!account) return NextResponse.json({ ok: false, message: "Войдите, чтобы повторить ошибку из своей партии." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as {
    historyId?: unknown;
    ply?: unknown;
    from?: unknown;
    to?: unknown;
    promotion?: unknown;
  } | null;
  if (!body || typeof body.historyId !== "string" || typeof body.ply !== "number" || typeof body.from !== "string" || typeof body.to !== "string") {
    return NextResponse.json({ ok: false, message: "Нужна позиция ошибки." }, { status: 400 });
  }
  const data = await coachForAccount(account.id);
  const item = data.report.replays.find((replay) => replay.historyId === body.historyId && replay.ply === body.ply);
  if (!item) return NextResponse.json({ ok: false, message: "Такой ошибки в разборе нет." }, { status: 404 });
  const game = new Chess(item.fen);
  try {
    const played = game.move({
      from: body.from,
      to: body.to,
      promotion: typeof body.promotion === "string" ? body.promotion : undefined,
    });
    if (!played) return NextResponse.json({ ok: false, message: "Так пойти нельзя." }, { status: 400 });
    const solved = played.san === item.bestSan;
    await saveTraining(account.id, "replay", `${item.historyId}:${item.ply}`, solved);
    return NextResponse.json({
      ok: true,
      status: solved ? "solved" : "wrong",
      san: played.san,
      bestSan: item.bestSan,
      explanation: solved ? item.explanation : `Разбор указывает ход ${item.bestSan}. ${item.explanation}`,
    });
  } catch {
    return NextResponse.json({ ok: false, message: "Так пойти нельзя." }, { status: 400 });
  }
}
