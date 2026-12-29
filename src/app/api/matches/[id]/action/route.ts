import { NextResponse } from "next/server";
import { matchResponse, requireMatchAccount } from "@/server/match-http";
import {
  cancelInvite,
  claimDraw,
  offerDraw,
  rematchAction,
  resignMatch,
} from "@/server/matches";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireMatchAccount();
  if (!auth.session) return auth.response;
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    action?: string;
  } | null;

  switch (body?.action) {
    case "resign":
      return matchResponse(await resignMatch(auth.session, id));
    case "draw-offer":
      return matchResponse(await offerDraw(auth.session, id, "offer"));
    case "draw-accept":
      return matchResponse(await offerDraw(auth.session, id, "accept"));
    case "draw-decline":
      return matchResponse(await offerDraw(auth.session, id, "decline"));
    case "claim-draw":
      return matchResponse(await claimDraw(auth.session, id));
    case "cancel":
      return matchResponse(await cancelInvite(auth.session, id));
    case "rematch-offer":
      return matchResponse(await rematchAction(auth.session, id, "offer"));
    case "rematch-accept":
      return matchResponse(await rematchAction(auth.session, id, "accept"));
    case "rematch-decline":
      return matchResponse(await rematchAction(auth.session, id, "decline"));
    default:
      return NextResponse.json(
        { ok: false, message: "Неизвестное действие." },
        { status: 400 },
      );
  }
}
