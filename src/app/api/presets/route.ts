import { NextResponse } from "next/server";
import { parseAppearance, type AppearancePreset } from "@/lib/customize/appearance";
import { withDatabase } from "@/server/db";
import { ensureDatabase } from "@/server/migrate";
import { getSessionAccount } from "@/server/session";

function parsePresets(value: unknown): AppearancePreset[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item === "object")
    .slice(0, 40)
    .map((item) => {
      const raw = item as { id?: unknown; name?: unknown; appearance?: unknown };
      return {
        id: typeof raw.id === "string" ? raw.id.slice(0, 80) : "",
        name: typeof raw.name === "string" ? raw.name.trim().slice(0, 40) : "",
        appearance: parseAppearance(raw.appearance),
      };
    })
    .filter((item) => item.id && item.name);
}

export async function GET() {
  const session = await getSessionAccount();
  if (!session) return NextResponse.json({ ok: true, signedIn: false, presets: null });
  await ensureDatabase();
  const account = await withDatabase((prisma) =>
    prisma.account.findUnique({
      where: { id: session.id },
      select: { presetsJson: true },
    }),
  );
  return NextResponse.json({
    ok: true,
    signedIn: true,
    presets: account?.presetsJson ? parsePresets(JSON.parse(account.presetsJson)) : null,
  });
}

export async function PUT(request: Request) {
  const session = await getSessionAccount();
  if (!session) return NextResponse.json({ ok: false, message: "Нужно войти." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { presets?: unknown } | null;
  const presets = parsePresets(body?.presets);
  await ensureDatabase();
  await withDatabase((prisma) =>
    prisma.account.update({
      where: { id: session.id },
      data: { presetsJson: JSON.stringify(presets) },
    }),
  );
  return NextResponse.json({ ok: true, presets });
}
