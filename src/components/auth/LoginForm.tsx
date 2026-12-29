"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction } from "@/server/actions";

const initialState = { ok: false, message: "" };

export function LoginForm({
  resetDone = false,
  next = "",
}: {
  resetDone?: boolean;
  next?: string;
}) {
  const [email, setEmail] = useState("");
  const [state, action, pending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => loginAction(formData),
    initialState,
  );

  return (
    <form className="card rise mx-auto w-full max-w-md p-6 sm:p-8" action={action}>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <p className="eyebrow">С возвращением</p>
      <h1 className="display mt-3 text-4xl">Вход</h1>
      <p className="muted mt-3 text-sm leading-6">
        Войдите по электронной почте и паролю. Сессия сохранится в браузере.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        <label className="field">
          <span>Почта</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Пароль</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Ваш пароль"
          />
        </label>
      </div>

      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={pending}>
        {pending ? "Входим…" : "Войти"}
      </button>

      {resetDone ? (
        <p className="mt-4 rounded-2xl bg-[var(--pine-soft)] px-4 py-3 text-sm leading-6 text-[var(--pine-deep)]" role="status">
          Пароль обновлён. Войдите с новым паролем.
        </p>
      ) : null}

      {state.message ? (
        <p className="mt-4 rounded-2xl bg-[var(--clay-soft)] px-4 py-3 text-sm leading-6 text-[var(--clay)]" role="alert">
          {state.message}
        </p>
      ) : null}

      <p className="muted mt-5 text-sm">
        <Link href="/forgot-password" className="font-bold text-[var(--pine-deep)] underline-offset-4 hover:underline">
          Забыли пароль?
        </Link>
      </p>
      <p className="muted mt-2 text-sm">
        Ещё нет аккаунта?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="font-bold text-[var(--pine-deep)] underline-offset-4 hover:underline"
        >
          Зарегистрироваться
        </Link>
      </p>
    </form>
  );
}
