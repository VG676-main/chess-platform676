import { NextResponse } from "next/server";
import { matchResponse, requireMatchAccount } from "@/server/match-http";
import { acceptInvite, declineInvite } from "@/server/matches";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const auth = await requireMatchAccount();
  if (!auth.session) return auth.response;
  const { token } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    action?: string;
  } | null;

  if (body?.action === "decline") {
    return matchResponse(await declineInvite(auth.session, token));
  }
  if (body?.action === "accept") {
    return matchResponse(await acceptInvite(auth.session, token));
  }
  return NextResponse.json(
    { ok: false, message: "Неизвестное действие." },
    { status: 400 },
  );
}
