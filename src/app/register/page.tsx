import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Регистрация",
};

export default function RegisterPage() {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем форму регистрации…</p>}>
        <RegisterContent />
      </Suspense>
    </div>
  );
}

async function RegisterContent() {
  const session = await getSessionAccount();
  if (session) {
    redirect(session.emailVerified ? "/profile" : "/verify-email");
  }
  return <RegisterForm />;
}
