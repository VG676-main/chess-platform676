"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function InvitePanel({
  token,
  signedIn,
  verified,
  isCreator,
  status,
  creatorNickname,
  colorLabel,
  limitLabel,
  matchId,
}: {
  token: string;
  signedIn: boolean;
  verified: boolean;
  isCreator: boolean;
  status: string;
  creatorNickname: string;
  colorLabel: string;
  limitLabel: string;
  matchId: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const next = `/invite/${token}`;

  async function respond(action: "accept" | "decline") {
    setPending(true);
    const response = await fetch(`/api/invites/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = (await response.json()) as {
      ok: boolean;
      message?: string;
      match?: { id: string };
    };
    setPending(false);
    if (!response.ok || !data.match) {
      setMessage(data.message ?? "Не удалось обработать приглашение.");
      return;
    }
    router.push(action === "accept" ? `/play/${data.match.id}` : "/play");
  }

  return (
    <div className="card mx-auto w-full max-w-lg p-6 sm:p-8">
      <p className="eyebrow">Приглашение</p>
      <h1 className="display mt-3 text-4xl">Партия с {creatorNickname}</h1>
      <p className="muted mt-3 text-sm leading-6">
        {colorLabel}. {limitLabel}. Игра без таймера: ход можно сделать позже.
      </p>

      {status !== "pending" ? (
        <div className="mt-6 grid gap-3">
          <p>Это приглашение уже закрыто.</p>
          <Link href={`/play/${matchId}`} className="btn btn-primary">
            Открыть партию
          </Link>
        </div>
      ) : !signedIn ? (
        <div className="mt-6 grid gap-3">
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn btn-primary">
            Войти и принять
          </Link>
          <Link
            href={`/register?next=${encodeURIComponent(next)}`}
            className="btn btn-secondary"
          >
            Зарегистрироваться
          </Link>
        </div>
      ) : !verified ? (
        <Link
          href={`/verify-email?next=${encodeURIComponent(next)}`}
          className="btn btn-primary mt-6"
        >
          Подтвердить почту
        </Link>
      ) : isCreator ? (
        <div className="mt-6 grid gap-3">
          <p>Это ваше приглашение. Отправьте ссылку другу.</p>
          <Link href={`/play/${matchId}`} className="btn btn-primary">
            Вернуться к партии
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-3">
          <button
            type="button"
            className="btn btn-primary"
            disabled={pending}
            onClick={() => respond("accept")}
          >
            Принять приглашение
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={() => respond("decline")}
          >
            Отказаться от партии
          </button>
        </div>
      )}

      {message ? <p className="mt-4 text-sm text-[var(--clay)]">{message}</p> : null}
    </div>
  );
}
