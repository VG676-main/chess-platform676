import { matchResponse, requireMatchAccount } from "@/server/match-http";
import { getMatchForAccount } from "@/server/matches";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireMatchAccount();
  if (!auth.session) return auth.response;
  const { id } = await context.params;
  return matchResponse(await getMatchForAccount(auth.session.id, id));
}
