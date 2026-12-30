import { cookies, headers } from "next/headers";
import { safeReturnPath } from "@/lib/return-path";

const RETURN_COOKIE = "kaissa_return";

async function cookieSecure(): Promise<boolean> {
  const headerStore = await headers();
  return headerStore.get("x-forwarded-proto") === "https";
}

export async function rememberReturnPath(path: string | null | undefined) {
  const safe = safeReturnPath(path);
  if (!safe) return;
  const cookieStore = await cookies();
  cookieStore.set(RETURN_COOKIE, safe, {
    httpOnly: true,
    sameSite: "lax",
    secure: await cookieSecure(),
    path: "/",
    maxAge: 60 * 60,
  });
}

export async function consumeReturnPath(fallback: string): Promise<string> {
  const cookieStore = await cookies();
  const safe = safeReturnPath(cookieStore.get(RETURN_COOKIE)?.value);
  if (safe) {
    cookieStore.delete(RETURN_COOKIE);
  }
  return safe ?? fallback;
}
