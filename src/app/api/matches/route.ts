import { NextResponse } from "next/server";
import { requireMatchAccount } from "@/server/match-http";
import { createMatch, listMatches } from "@/server/matches";

export async function GET() {
  const auth = await requireMatchAccount();
  if (!auth.session) return auth.response;
  const matches = await listMatches(auth.session.id);
  return NextResponse.json({ ok: true, matches });
}

export async function POST(request: Request) {
  const auth = await requireMatchAccount();
  if (!auth.session) return auth.response;

  const body = (await request.json().catch(() => null)) as {
    color?: string;
    responseDays?: unknown;
  } | null;

  const result = await createMatch(auth.session, {
    color: body?.color ?? "",
    responseDays: body?.responseDays ?? null,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status },
    );
  }
  return NextResponse.json({ ok: true, match: result.match });
}
