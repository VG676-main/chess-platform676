import { NextResponse } from "next/server";
import { botResponse, requireBotAccount } from "@/server/bot-http";
import { playBotUserMove } from "@/server/bot-games";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    from?: string;
    to?: string;
    promotion?: string;
    expectedVersion?: number;
    clientMoveId?: string;
  } | null;

  try {
    return botResponse(
      await playBotUserMove(auth.session, id, {
        from: body?.from ?? "",
        to: body?.to ?? "",
        promotion: body?.promotion,
        expectedVersion: Number(body?.expectedVersion),
        clientMoveId: body?.clientMoveId ?? "",
      }),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Бот не смог ответить.";
    return NextResponse.json({ ok: false, message }, { status: 503 });
  }
}
