import { NextResponse } from "next/server";
import { parseCollections } from "@/lib/customize/collections";
import { withDatabase } from "@/server/db";
import { ensureDatabase } from "@/server/migrate";
import { getSessionAccount } from "@/server/session";

export async function GET() {
  const session = await getSessionAccount();
  if (!session) return NextResponse.json({ ok: true, signedIn: false, collections: null });
  await ensureDatabase();
  const account = await withDatabase((prisma) =>
    prisma.account.findUnique({
      where: { id: session.id },
      select: { collectionsJson: true },
    }),
  );
  return NextResponse.json({
    ok: true,
    signedIn: true,
    collections: account?.collectionsJson ? parseCollections(JSON.parse(account.collectionsJson)) : null,
  });
}

export async function PUT(request: Request) {
  const session = await getSessionAccount();
  if (!session) return NextResponse.json({ ok: false, message: "Нужно войти." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { collections?: unknown } | null;
  const collections = parseCollections(body?.collections);
  await ensureDatabase();
  await withDatabase((prisma) =>
    prisma.account.update({
      where: { id: session.id },
      data: { collectionsJson: JSON.stringify(collections) },
    }),
  );
  return NextResponse.json({ ok: true, collections });
}
