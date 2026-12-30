import { NextResponse } from "next/server";
import { getSessionAccount } from "@/server/session";
import type { BotActionResult } from "@/server/bot-games";

export async function requireBotAccount() {
  const session = await getSessionAccount();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json({ ok: false, message: "Войдите в аккаунт." }, { status: 401 }),
    };
  }
  if (!session.emailVerified) {
    return {
      session: null,
      response: NextResponse.json(
        { ok: false, message: "Сначала подтвердите почту." },
        { status: 403 },
      ),
    };
  }
  return { session, response: null };
}

export function botResponse(result: BotActionResult) {
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message, game: result.game ?? null },
      { status: result.status },
    );
  }
  return NextResponse.json({ ok: true, game: result.game });
}
