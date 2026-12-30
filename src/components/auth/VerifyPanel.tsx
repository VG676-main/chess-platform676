"use client";

import { useActionState } from "react";
import { resendVerificationAction, verifyEmailAction } from "@/server/actions";

const initialState = { ok: false, message: "" };

export function VerifyPanel({
  token,
  email,
  next = "",
  pendingLink = null,
}: {
  token: string;
  email: string | null;
  next?: string;
  pendingLink?: string | null;
}) {
  const [verifyState, verifyAction, verifyPending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => verifyEmailAction(formData),
    initialState,
  );
  const [resendState, resendAction, resendPending] = useActionState(
    async () => resendVerificationAction(),
    initialState,
  );

  return (
    <div className="card mx-auto w-full max-w-lg p-6 sm:p-8">
      <p className="eyebrow">Подтверждение</p>
      <h1 className="display mt-3 text-4xl">Проверьте почту</h1>
      <p className="muted mt-3 text-sm leading-6">
        {pendingLink && email
          ? `Подтвердите почту ${email}, чтобы открыть партии, ботов и профиль.`
          : email
            ? `Мы отправили ссылку на ${email}. Откройте её, чтобы подтвердить аккаунт.`
            : "Откройте ссылку из письма, чтобы подтвердить электронную почту."}
      </p>

      {pendingLink ? (
        <p className="mt-6 text-sm leading-6">
          Почтовый сервис ещё не подключён. Откройте ссылку для своего аккаунта:{" "}
          <a href={pendingLink} className="font-bold text-[var(--pine-deep)]">
            подтвердить почту
          </a>
          .
        </p>
      ) : null}

      {token ? (
        <form className="mt-6" action={verifyAction}>
          <input type="hidden" name="token" value={token} />
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <button type="submit" className="btn btn-primary" disabled={verifyPending}>
            {verifyPending ? "Подтверждаем…" : "Подтвердить почту"}
          </button>
        </form>
      ) : null}

      {email ? (
        <form className="mt-4" action={resendAction}>
          <button type="submit" className="btn btn-secondary" disabled={resendPending}>
            {resendPending ? "Отправляем…" : "Отправить письмо ещё раз"}
          </button>
        </form>
      ) : null}

      {verifyState.message || resendState.message ? (
        <p className="mt-4 text-sm leading-6 text-[var(--clay)]" role="status">
          {verifyState.message || resendState.message}
        </p>
      ) : null}
    </div>
  );
}
