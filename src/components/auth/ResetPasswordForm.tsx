"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/server/actions";

const initialState = { ok: false, message: "" };

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => resetPasswordAction(formData),
    initialState,
  );

  return (
    <form className="card mx-auto w-full max-w-md p-6 sm:p-8" action={action}>
      <p className="eyebrow">Новый пароль</p>
      <h1 className="display mt-3 text-4xl">Задайте пароль</h1>
      <input type="hidden" name="token" value={token} />
      <label className="field mt-6">
        <span>Новый пароль</span>
        <input name="password" type="password" autoComplete="new-password" />
      </label>
      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={pending}>
        {pending ? "Сохраняем…" : "Сохранить пароль"}
      </button>
      {state.message ? (
        <p className="mt-4 text-sm leading-6 text-[var(--clay)]" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
