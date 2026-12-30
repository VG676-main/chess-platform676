import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { VerifyPanel } from "@/components/auth/VerifyPanel";
import { isDevelopmentMailboxEnabled, pendingVerificationLink } from "@/server/mail";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Подтверждение почты",
};

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; next?: string }>;
}) {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем подтверждение…</p>}>
        <VerifyContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function VerifyContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; next?: string }>;
}) {
  const session = await getSessionAccount();
  const params = await searchParams;
  const pendingLink =
    session && !session.emailVerified ? await pendingVerificationLink(session.email) : null;

  return (
    <>
      <VerifyPanel
        token={params.token ?? ""}
        email={session?.email ?? null}
        next={params.next ?? ""}
        pendingLink={params.token ? null : pendingLink}
      />
      {isDevelopmentMailboxEnabled() ? (
        <p className="muted mx-auto mt-4 max-w-lg text-sm">
          В режиме разработки письма можно открыть в{" "}
          <Link href="/dev/mailbox" className="font-bold text-[var(--pine-deep)]">
            локальном почтовом ящике
          </Link>
          .
        </p>
      ) : null}
    </>
  );
}
