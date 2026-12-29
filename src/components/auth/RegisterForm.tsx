"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { AvailabilityHint } from "@/components/auth/AvailabilityHint";
import { registerAction } from "@/server/actions";

const initialState = { ok: false, message: "" };

export function RegisterForm({ next = "" }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [state, action, pending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => registerAction(formData),
    initialState,
  );

  return (
    <form className="card rise mx-auto w-full max-w-md p-6 sm:p-8" action={action}>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <p className="eyebrow">Новый аккаунт</p>
      <h1 className="display mt-3 text-4xl">Регистрация</h1>
      <p className="muted mt-3 text-sm leading-6">
        Создайте аккаунт с уникальным никнеймом. После регистрации нужно подтвердить почту.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        <label className="field">
          <span>Никнейм</span>
          <input
            name="nickname"
            autoComplete="username"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            placeholder="например, mira_kaspar"
          />
          <AvailabilityHint field="nickname" value={nickname} />
        </label>
        <label className="field">
          <span>Почта</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
          <AvailabilityHint field="email" value={email} />
        </label>
        <label className="field">
          <span>Пароль</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Не меньше 8 символов"
          />
        </label>
      </div>

      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={pending}>
        {pending ? "Создаём аккаунт…" : "Создать аккаунт"}
      </button>

      {state.message ? (
        <p className="mt-4 rounded-2xl bg-[var(--clay-soft)] px-4 py-3 text-sm leading-6 text-[var(--clay)]" role="alert">
          {state.message}
        </p>
      ) : null}

      <p className="muted mt-5 text-sm">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="font-bold text-[var(--pine-deep)] underline-offset-4 hover:underline">
          Войти
        </Link>
      </p>
    </form>
  );
}
