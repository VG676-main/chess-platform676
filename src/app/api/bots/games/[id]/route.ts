import { botResponse, requireBotAccount } from "@/server/bot-http";
import { getBotGame } from "@/server/bot-games";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireBotAccount();
  if (!auth.session) return auth.response;
  const { id } = await context.params;
  return botResponse(await getBotGame(auth.session, id));
}
