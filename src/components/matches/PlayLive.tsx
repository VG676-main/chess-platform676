"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { responseLimitLabel } from "@/lib/matches/deadline";
import type { MatchListItem } from "@/lib/matches/types";

type Notice = {
  id: string;
  matchId: string | null;
  body: string;
  readAt: string | null;
};

export function PlayLive({
  initialMatches,
  initialNotifications,
}: {
  initialMatches: MatchListItem[];
  initialNotifications: Notice[];
}) {
  const [matches, setMatches] = useState(initialMatches);
  const [notifications, setNotifications] = useState(initialNotifications);

  useEffect(() => {
    let cancelled = false;
    async function refresh() {
      const [matchResponse, noticeResponse] = await Promise.all([
        fetch("/api/matches", { cache: "no-store" }),
        fetch("/api/notifications", { cache: "no-store" }),
      ]);
      if (cancelled) return;
      if (matchResponse.ok) {
        const data = (await matchResponse.json()) as { matches?: MatchListItem[] };
        if (data.matches) setMatches(data.matches);
      }
      if (noticeResponse.ok) {
        const data = (await noticeResponse.json()) as { notifications?: Notice[] };
        if (data.notifications) setNotifications(data.notifications);
      }
    }
    const timer = window.setInterval(refresh, 4000);
    window.addEventListener("focus", refresh);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const active = matches.filter(
    (match) => match.status === "active" || match.status === "pending",
  );
  const finished = matches.filter(
    (match) =>
      match.status === "finished" ||
      match.status === "declined" ||
      match.status === "cancelled",
  );
  const unread = notifications.filter((item) => !item.readAt);

  return (
    <div className="grid gap-5">
      <Card className="p-5">
        <h2 className="display text-2xl">Активные партии</h2>
        <MatchList items={active} empty="Активных партий пока нет." />
      </Card>
      <Card className="p-5">
        <h2 className="display text-2xl">Завершённые партии</h2>
        <MatchList items={finished} empty="Завершённых партий пока нет." />
      </Card>
      <Card className="p-5">
        <h2 className="display text-2xl">Уведомления</h2>
        {unread.length === 0 ? (
          <p className="muted mt-3 text-sm">Новых уведомлений нет.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {unread.slice(0, 8).map((item) => (
              <li key={item.id} className="text-sm leading-6">
                {item.matchId ? (
                  <Link
                    href={`/play/${item.matchId}`}
                    className="font-bold text-[var(--pine-deep)]"
                  >
                    {item.body}
                  </Link>
                ) : (
                  item.body
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function MatchList({ items, empty }: { items: MatchListItem[]; empty: string }) {
  if (items.length === 0) {
    return <p className="muted mt-3 text-sm">{empty}</p>;
  }

  return (
    <ul className="mt-4 grid gap-3">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={`/play/${item.id}`}
            className="block rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3"
          >
            <p className="font-bold">{item.opponentName}</p>
            <p className="muted mt-1 text-sm">
              {item.status === "pending"
                ? "Ждём принятия приглашения"
                : item.status === "active"
                  ? item.yourTurn
                    ? "Ваш ход"
                    : "Ход соперника"
                  : item.result === "1/2-1/2"
                    ? "Ничья"
                    : item.result
                      ? `Результат ${item.result}`
                      : "Партия закрыта"}
            </p>
            <p className="muted mt-1 text-xs">{responseLimitLabel(item.responseDays)}</p>
            {item.turnDeadlineAt && item.status === "active" ? (
              <p className="muted mt-1 text-xs">
                Ответить до {new Date(item.turnDeadlineAt).toLocaleString("ru-RU")}
              </p>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
