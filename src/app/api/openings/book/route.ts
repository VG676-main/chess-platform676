import { NextResponse } from "next/server";
import { getSessionAccount } from "@/server/session";
import { saveOpeningBook } from "@/server/learning/store";

export async function POST(request: Request) {
  const account = await getSessionAccount();
  if (!account) return NextResponse.json({ ok: false, message: "Войдите, чтобы сохранить книгу в аккаунте." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { lineId?: unknown; note?: unknown; favorite?: unknown } | null;
  if (!body || typeof body.lineId !== "string") {
    return NextResponse.json({ ok: false, message: "Нужен дебют." }, { status: 400 });
  }
  try {
    await saveOpeningBook(account.id, body.lineId, typeof body.note === "string" ? body.note : "", body.favorite !== false);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Книгу сохранить не удалось.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
