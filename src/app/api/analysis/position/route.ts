import { NextResponse } from "next/server";
import { analysisLevels } from "@/lib/analysis/levels";
import { analyzeFen } from "@/server/analysis/run";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { fen?: unknown; level?: unknown } | null;
  if (!body || typeof body.fen !== "string" || body.fen.length > 120) {
    return NextResponse.json({ ok: false, message: "Нужна позиция." }, { status: 400 });
  }
  const level = typeof body.level === "string" && body.level in analysisLevels ? body.level : "standard";
  try {
    const analysis = await analyzeFen(body.fen, level);
    return NextResponse.json({ ok: true, analysis });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Движок не смог разобрать позицию.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
