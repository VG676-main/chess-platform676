import { cookies, headers } from "next/headers";
import { randomUUID } from "node:crypto";
import { withDatabase } from "@/server/db";
import { createSecretToken, hashToken } from "@/server/tokens";

export const SESSION_COOKIE = "kaissa_session";
const SESSION_DAYS = 30;

export type SessionAccount = {
  id: string;
  email: string;
  nickname: string;
  emailVerified: boolean;
};

async function cookieSecure(): Promise<boolean> {
  const headerStore = await headers();
  return headerStore.get("x-forwarded-proto") === "https";
}

export async function createSession(accountId: string): Promise<void> {
  const token = createSecretToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await withDatabase((prisma) =>
    prisma.session.create({
      data: {
        id: randomUUID(),
        accountId,
        tokenHash: hashToken(token),
        expiresAt,
      },
    }),
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await cookieSecure(),
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await withDatabase((prisma) =>
      prisma.session.deleteMany({
        where: { tokenHash: hashToken(token) },
      }),
    );
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionAccount(): Promise<SessionAccount | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  return withDatabase(async (prisma) => {
    const session = await prisma.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { account: true },
    });

    if (!session || session.expiresAt.getTime() <= Date.now()) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } });
      }
      return null;
    }

    return {
      id: session.account.id,
      email: session.account.email,
      nickname: session.account.nickname,
      emailVerified: Boolean(session.account.emailVerifiedAt),
    };
  });
}

export async function destroyAccountSessions(accountId: string): Promise<void> {
  await withDatabase((prisma) =>
    prisma.session.deleteMany({ where: { accountId } }),
  );
}
