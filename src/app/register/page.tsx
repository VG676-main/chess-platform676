import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { safeReturnPath } from "@/lib/return-path";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Регистрация",
};

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем форму регистрации…</p>}>
        <RegisterContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = safeReturnPath(params.next);
  const session = await getSessionAccount();
  if (session) {
    redirect(session.emailVerified ? (next ?? "/profile") : "/verify-email");
  }
  return <RegisterForm next={next ?? ""} />;
}
