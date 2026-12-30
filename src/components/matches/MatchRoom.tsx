"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnalyzeGameButton } from "@/components/analysis/AnalyzeGameButton";
import { ChessGame } from "@/components/chess/ChessGame";
import { Card } from "@/components/ui/Card";
import { responseLimitLabel } from "@/lib/matches/deadline";
import type { MatchView } from "@/lib/matches/types";

export function MatchRoom({
  initial,
  accountId,
}: {
  initial: MatchView;
  accountId: string;
}) {
  const router = useRouter();
  const [match, setMatch] = useState(initial);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function refresh() {
      const response = await fetch(`/api/matches/${initial.id}`, {
        cache: "no-store",
      });
      if (!response.ok || cancelled) return;
      const data = (await response.json()) as { match?: MatchView };
      if (data.match) setMatch(data.match);
    }
    const timer = window.setInterval(refresh, 4000);
    window.addEventListener("focus", refresh);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [initial.id]);

  const sans = useMemo(() => match.moves.map((move) => move.san), [match.moves]);
  const opponent =
    match.yourColor === "w" ? match.black?.nickname : match.white?.nickname;

  async function sendMove(move: {
    from: string;
    to: string;
    promotion?: string;
  }) {
    const response = await fetch(`/api/matches/${match.id}/move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...move,
        expectedVersion: match.version,
        clientMoveId: crypto.randomUUID(),
      }),
    });
    const data = (await response.json()) as {
      ok: boolean;
      message?: string;
      match?: MatchView | null;
    };
    if (data.match) setMatch(data.match);
    if (!response.ok) {
      setMessage(data.message ?? "Ход не принят.");
      return false;
    }
    setMessage("");
    return true;
  }

  async function act(action: string) {
    setBusy(true);
    const response = await fetch(`/api/matches/${match.id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = (await response.json()) as {
      ok: boolean;
      message?: string;
      match?: MatchView | null;
    };
    setBusy(false);
    if (data.match) {
      if (action === "rematch-accept" && data.match.id !== match.id) {
        router.push(`/play/${data.match.id}`);
        return;
      }
      setMatch(data.match);
    }
    setMessage(response.ok ? "" : (data.message ?? "Действие не выполнено."));
  }

  const deadline = match.turnDeadlineAt
    ? new Date(match.turnDeadlineAt).toLocaleString("ru-RU")
    : null;

  return (
    <div className="grid gap-5">
      <Card className="p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="eyebrow">Партия с другом</p>
            <h1 className="display mt-2 text-4xl">
              {opponent ? `Против ${opponent}` : "Ожидание соперника"}
            </h1>
          </div>
          <Link href="/play" className="btn btn-secondary">
            К списку партий
          </Link>
        </div>
        <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
          {match.outcomeLabel}
        </p>
        <p className="muted mt-1 text-sm">{responseLimitLabel(match.responseDays)}</p>
        {deadline && match.status === "active" ? (
          <p className="muted mt-1 text-sm">Ответить до {deadline}</p>
        ) : null}
        {match.yourTurn ? (
          <p className="mt-2 text-sm font-bold text-[var(--pine-deep)]">Ваш ход</p>
        ) : match.status === "active" ? (
          <p className="muted mt-2 text-sm">Сейчас ход соперника</p>
        ) : null}
        {message ? <p className="mt-2 text-sm text-[var(--clay)]">{message}</p> : null}
      </Card>

      {match.status === "pending" ? (
        <Card className="p-5">
          <p>Отправьте другу ссылку-приглашение.</p>
          {match.invitePath ? (
            <InviteLink path={match.invitePath} />
          ) : (
            <p className="muted mt-2 text-sm">Приглашение ожидает ответа.</p>
          )}
          {match.creator.id === accountId ? (
            <button
              type="button"
              className="btn btn-secondary mt-4"
              disabled={busy}
              onClick={() => act("cancel")}
            >
              Отказаться от партии
            </button>
          ) : null}
        </Card>
      ) : (
        <ChessGame
          key={match.id}
          persistKey={match.id}
          serverSans={sans}
          playerColor={match.yourColor ?? undefined}
          allowMove={match.yourTurn}
          onMoveRequest={sendMove}
          localControls={false}
        />
      )}

      {match.status === "active" ? (
        <Card className="grid gap-2 p-5 sm:grid-cols-2">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={busy}
            onClick={() => act("draw-offer")}
          >
            Предложить ничью
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={busy}
            onClick={() => act("resign")}
          >
            Сдаться
          </button>
          {match.drawOfferedBy && match.drawOfferedBy !== accountId ? (
            <>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => act("draw-accept")}
              >
                Принять ничью
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => act("draw-decline")}
              >
                Отклонить ничью
              </button>
            </>
          ) : null}
          {match.outcomeLabel.includes("Можно потребовать ничью") && match.yourTurn ? (
            <button
              type="button"
              className="btn btn-secondary"
              disabled={busy}
              onClick={() => act("claim-draw")}
            >
              Потребовать ничью
            </button>
          ) : null}
        </Card>
      ) : null}

      {match.status === "finished" ? (
        <Card className="grid gap-2 p-5">
          <AnalyzeGameButton
            moves={sans}
            whiteName={match.white?.nickname ?? "Белые"}
            blackName={match.black?.nickname ?? "Чёрные"}
            result={match.result ?? "1/2-1/2"}
          />
          {match.rematchMatchId ? (
            <Link href={`/play/${match.rematchMatchId}`} className="btn btn-primary">
              Открыть реванш
            </Link>
          ) : match.rematchOfferedBy === accountId ? (
            <p className="text-sm">Реванш предложен. Ждём ответа соперника.</p>
          ) : match.rematchOfferedBy ? (
            <>
              <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                onClick={() => act("rematch-accept")}
              >
                Принять реванш
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => act("rematch-decline")}
              >
                Отклонить реванш
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => act("rematch-offer")}
            >
              Предложить реванш
            </button>
          )}
        </Card>
      ) : null}
    </div>
  );
}

function InviteLink({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  const href =
    typeof window === "undefined" ? path : `${window.location.origin}${path}`;

  return (
    <div className="mt-3 grid gap-2">
      <input
        className="min-h-12 w-full rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
        readOnly
        value={href}
        aria-label="Ссылка-приглашение"
      />
      <button
        type="button"
        className="btn btn-primary"
        onClick={async () => {
          await navigator.clipboard.writeText(href);
          setCopied(true);
        }}
      >
        {copied ? "Ссылка скопирована" : "Скопировать ссылку"}
      </button>
    </div>
  );
}
