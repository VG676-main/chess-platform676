import { NextResponse } from "next/server";
import { requireBotAccount } from "@/server/bot-http";
import { getBotPreferences, updateBotPreferences } from "@/server/bot-games";

export async function GET() {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  return NextResponse.json({ ok: true, preferences: await getBotPreferences(auth.session.id) });
}

export async function POST(request: Request) {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  const body = (await request.json().catch(() => null)) as {
    adaptiveEnabled?: boolean;
    botDialogues?: boolean;
  } | null;
  const preferences = await updateBotPreferences(auth.session.id, {
    adaptiveEnabled: body?.adaptiveEnabled,
    botDialogues: body?.botDialogues,
  });
  return NextResponse.json({ ok: true, preferences });
}
