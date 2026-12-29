import { NextResponse } from "next/server";
import { requireMatchAccount } from "@/server/match-http";
import { listNotifications } from "@/server/matches";

export async function GET() {
  const auth = await requireMatchAccount();
  if (!auth.session) return auth.response;
  const notifications = await listNotifications(auth.session.id);
  return NextResponse.json({
    ok: true,
    notifications: notifications.map((item) => ({
      id: item.id,
      matchId: item.matchId,
      kind: item.kind,
      body: item.body,
      readAt: item.readAt?.toISOString() ?? null,
      createdAt: item.createdAt.toISOString(),
    })),
  });
}
