"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction } from "@/server/actions";

const initialState = { ok: false, message: "" };

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => forgotPasswordAction(formData),
    initialState,
  );

  return (
    <form className="card mx-auto w-full max-w-md p-6 sm:p-8" action={action}>
      <p className="eyebrow">Доступ</p>
      <h1 className="display mt-3 text-4xl">Восстановление пароля</h1>
      <p className="muted mt-3 text-sm leading-6">
        Укажите почту аккаунта. Если он существует, мы отправим ссылку для нового пароля.
      </p>
      <label className="field mt-6">
        <span>Почта</span>
        <input name="email" type="email" autoComplete="email" />
      </label>
      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={pending}>
        {pending ? "Отправляем…" : "Отправить ссылку"}
      </button>
      {state.message ? (
        <p className="mt-4 text-sm leading-6 text-[var(--ink-soft)]" role="status">
          {state.message}
        </p>
      ) : null}
      <p className="muted mt-5 text-sm">
        <Link href="/login" className="font-bold text-[var(--pine-deep)]">
          Вернуться ко входу
        </Link>
      </p>
    </form>
  );
}
