import { NextResponse } from "next/server";
import { parseAppearance } from "@/lib/customize/appearance";
import { withDatabase } from "@/server/db";
import { ensureDatabase } from "@/server/migrate";
import { getSessionAccount } from "@/server/session";

export async function GET() {
  const session = await getSessionAccount();
  if (!session) return NextResponse.json({ ok: true, signedIn: false, appearance: null });
  await ensureDatabase();
  const account = await withDatabase((prisma) =>
    prisma.account.findUnique({
      where: { id: session.id },
      select: { appearanceJson: true, appearanceUpdatedAt: true },
    }),
  );
  if (!account?.appearanceJson) return NextResponse.json({ ok: true, signedIn: true, appearance: null });
  const appearance = parseAppearance(JSON.parse(account.appearanceJson));
  if (account.appearanceUpdatedAt) appearance.updatedAt = account.appearanceUpdatedAt.toISOString();
  return NextResponse.json({ ok: true, signedIn: true, appearance });
}

export async function PUT(request: Request) {
  const session = await getSessionAccount();
  if (!session) return NextResponse.json({ ok: false, message: "Нужно войти." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { appearance?: unknown } | null;
  const appearance = parseAppearance(body?.appearance);
  const updatedAt = new Date();
  appearance.updatedAt = updatedAt.toISOString();
  await ensureDatabase();
  await withDatabase((prisma) =>
    prisma.account.update({
      where: { id: session.id },
      data: {
        appearanceJson: JSON.stringify(appearance),
        appearanceUpdatedAt: updatedAt,
      },
    }),
  );
  return NextResponse.json({ ok: true, appearance });
}
