import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { safeReturnPath } from "@/lib/return-path";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Вход",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string; next?: string }>;
}) {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем форму входа…</p>}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string; next?: string }>;
}) {
  const params = await searchParams;
  const next = safeReturnPath(params.next);
  const session = await getSessionAccount();
  if (session) {
    redirect(session.emailVerified ? (next ?? "/profile") : "/verify-email");
  }
  return <LoginForm resetDone={params.reset === "1"} next={next ?? ""} />;
}
