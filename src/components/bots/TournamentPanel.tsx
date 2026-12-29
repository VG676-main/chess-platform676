"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { tournaments } from "@/lib/bots/tournaments";

type Progress = {
  id: string;
  level: string;
  stageIndex: number;
  stageWins: number;
  status: string;
};

export function TournamentPanel({ initial }: { initial: Progress[] }) {
  const router = useRouter();
  const [progress, setProgress] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  async function start(level: string) {
    setPending(level);
    setError(null);
    const created = await fetch("/api/bots/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ level }),
    });
    const data = (await created.json().catch(() => null)) as {
      message?: string;
      tournament?: Progress;
    } | null;
    if (!created.ok || !data?.tournament) {
      setPending(null);
      setError(data?.message ?? "Не удалось начать турнир.");
      return;
    }
    setProgress((current) => [data.tournament!, ...current.filter((item) => item.id !== data.tournament!.id)]);
    const gameResponse = await fetch("/api/bots/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "ordinary", tournamentId: data.tournament.id, color: "white" }),
    });
    const gameData = (await gameResponse.json().catch(() => null)) as {
      message?: string;
      game?: { id: string };
    } | null;
    setPending(null);
    if (!gameResponse.ok || !gameData?.game) {
      setError(gameData?.message ?? "Турнир начат, но партию создать не удалось.");
      return;
    }
    router.push(`/play/bot/${gameData.game.id}`);
  }

  return (
    <div className="grid gap-4">
      {error ? <p className="text-sm text-[var(--clay)]">{error}</p> : null}
      {tournaments.map((item) => {
        const current = progress.find((row) => row.level === item.id && row.status === "active");
        const finished = progress.find((row) => row.level === item.id && row.status === "finished");
        return (
          <Card key={item.id} className="p-5">
            <h2 className="display text-3xl">{item.title}</h2>
            <p className="muted mt-2 text-sm leading-6">{item.description}</p>
            <p className="mt-2 text-sm">Награда: {item.rewardTitle}</p>
            {current ? (
              <p className="mt-2 text-sm">
                Этап {current.stageIndex + 1}: {item.stages[current.stageIndex]?.title}. Побед на этапе: {current.stageWins}.
              </p>
            ) : null}
            {finished ? <p className="mt-2 text-sm">Турнир пройден. Награда сохранена в профиле.</p> : null}
            <button
              type="button"
              className="btn btn-primary mt-4"
              onClick={() => start(item.id)}
              disabled={pending === item.id}
            >
              {pending === item.id ? "Готовим партию…" : current ? "Продолжить" : "Начать"}
            </button>
          </Card>
        );
      })}
    </div>
  );
}
