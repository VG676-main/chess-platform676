import { botResponse, requireBotAccount } from "@/server/bot-http";
import { actOnBotGame } from "@/server/bot-games";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { action?: string } | null;
  return botResponse(await actOnBotGame(auth.session, id, body?.action ?? ""));
}
