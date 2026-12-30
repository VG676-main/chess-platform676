import { NextResponse } from "next/server";
import { Chess } from "chess.js";
import { drillById } from "@/lib/training/drills";
import { playUserMove, replay } from "@/lib/puzzles/check";
import { getSessionAccount } from "@/server/session";
import { saveTraining } from "@/server/learning/store";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    drillId?: unknown;
    sans?: unknown;
    move?: { from?: unknown; to?: unknown; promotion?: unknown };
    reveal?: unknown;
  } | null;
  if (!body || typeof body.drillId !== "string") {
    return NextResponse.json({ ok: false, message: "Нужно упражнение." }, { status: 400 });
  }
  const drill = drillById(body.drillId);
  if (!drill) return NextResponse.json({ ok: false, message: "Такого упражнения нет." }, { status: 404 });
  const account = await getSessionAccount();
  const sans = Array.isArray(body.sans) ? body.sans.filter((item): item is string => typeof item === "string").slice(0, 16) : [];

  if (body.reveal === true) {
    if (account) await saveTraining(account.id, drill.kind, drill.id, false);
    return NextResponse.json({ ok: true, status: "revealed", solution: drill.solution, explanation: drill.explanation });
  }

  if (!body.move || typeof body.move.from !== "string" || typeof body.move.to !== "string") {
    return NextResponse.json({ ok: false, message: "Нужен ход." }, { status: 400 });
  }

  let board: Chess;
  try {
    board = replay(drill.fen, sans);
  } catch {
    return NextResponse.json({ ok: false, message: "Ходы упражнения записаны неверно." }, { status: 400 });
  }
  if (board.turn() !== drill.fen.split(" ")[1]) {
    return NextResponse.json({ ok: false, message: "Сейчас ход соперника уже сделан." }, { status: 400 });
  }

  const played = playUserMove(drill.fen, sans, {
    from: body.move.from,
    to: body.move.to,
    promotion: typeof body.move.promotion === "string" ? body.move.promotion : undefined,
  });
  if (!played) return NextResponse.json({ ok: false, message: "Так пойти нельзя." }, { status: 400 });

  const allowed = sans.length === 0 && drill.accept ? drill.accept : [drill.solution[sans.length]].filter(Boolean);
  const accepted = allowed.includes(played.san) || played.game.isCheckmate();
  if (!accepted) {
    if (account) await saveTraining(account.id, drill.kind, drill.id, false);
    return NextResponse.json({
      ok: true,
      status: "wrong",
      fen: replay(drill.fen, sans).fen(),
      message: "Этот ход не совпадает с заданием. Можно попробовать ещё раз.",
    });
  }

  const nextSans = [...sans, played.san];
  if (!played.game.isCheckmate()) {
    const reply = drill.solution[nextSans.length];
    if (reply && drill.solution[sans.length] === played.san) {
      played.game.move(reply);
      nextSans.push(reply);
    }
  }

  const principleDone = sans.length === 0 && Boolean(drill.accept?.includes(played.san)) && drill.solution.length === 1;
  const done = played.game.isCheckmate() || nextSans.length >= drill.solution.length || principleDone;
  if (done) {
    if (account) await saveTraining(account.id, drill.kind, drill.id, true);
    return NextResponse.json({
      ok: true,
      status: "solved",
      fen: played.game.fen(),
      sans: nextSans,
      solution: drill.solution,
      explanation: drill.explanation,
    });
  }

  return NextResponse.json({ ok: true, status: "continue", fen: played.game.fen(), sans: nextSans });
}
