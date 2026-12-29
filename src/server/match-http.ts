import { NextResponse } from "next/server";
import { getSessionAccount } from "@/server/session";
import type { MatchActionResult } from "@/server/matches";

export async function requireMatchAccount() {
  const session = await getSessionAccount();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json(
        { ok: false, message: "Войдите в аккаунт." },
        { status: 401 },
      ),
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

export function matchResponse(result: MatchActionResult) {
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message, match: result.match ?? null },
      { status: result.status },
    );
  }
  return NextResponse.json({ ok: true, match: result.match });
}
