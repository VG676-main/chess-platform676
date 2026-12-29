import { matchResponse, requireMatchAccount } from "@/server/match-http";
import { playMatchMove } from "@/server/matches";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireMatchAccount();
  if (!auth.session) return auth.response;
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    from?: string;
    to?: string;
    promotion?: string;
    expectedVersion?: number;
    clientMoveId?: string;
  } | null;

  return matchResponse(
    await playMatchMove(auth.session, id, {
      from: body?.from ?? "",
      to: body?.to ?? "",
      promotion: body?.promotion,
      expectedVersion: Number(body?.expectedVersion),
      clientMoveId: body?.clientMoveId ?? "",
    }),
  );
}
