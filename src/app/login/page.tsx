import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Вход",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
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
  searchParams: Promise<{ reset?: string }>;
}) {
  const session = await getSessionAccount();
  if (session) {
    redirect(session.emailVerified ? "/profile" : "/verify-email");
  }
  const params = await searchParams;
  return <LoginForm resetDone={params.reset === "1"} />;
}
