"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnalyzeGameButton } from "@/components/analysis/AnalyzeGameButton";
import { ChessGame } from "@/components/chess/ChessGame";
import { Card } from "@/components/ui/Card";
import type { BotGameView } from "@/lib/bots/types";

function formatClock(ms: number | null) {
  if (ms == null) return "без часов";
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function BotRoom({ initial }: { initial: BotGameView }) {
  const router = useRouter();
  const [game, setGame] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (game.status !== "active") return;
    const timer = window.setInterval(async () => {
      const response = await fetch(`/api/bots/games/${game.id}`, { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { game?: BotGameView };
      if (data.game) setGame(data.game);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [game.id, game.status]);

  async function sendMove(move: { from: string; to: string; promotion?: string }) {
    setBusy(true);
    setError(null);
    const response = await fetch(`/api/bots/games/${game.id}/move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...move,
        expectedVersion: game.version,
        clientMoveId: crypto.randomUUID(),
      }),
    });
    const data = (await response.json().catch(() => null)) as {
      message?: string;
      game?: BotGameView;
    } | null;
    setBusy(false);
    if (data?.game) setGame(data.game);
    if (!response.ok) {
      setError(data?.message ?? "Ход не принят.");
      return false;
    }
    return true;
  }

  async function act(action: string) {
    setBusy(true);
    const response = await fetch(`/api/bots/games/${game.id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = (await response.json().catch(() => null)) as { game?: BotGameView; message?: string } | null;
    setBusy(false);
    if (data?.game) setGame(data.game);
    if (!response.ok) setError(data?.message ?? "Действие не выполнено.");
  }

  async function nextSeries() {
    if (!game.series) return;
    setBusy(true);
    const response = await fetch("/api/bots/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "series",
        seriesId: game.series.id,
        characterId: game.characterId,
        color: game.playerColor === "w" ? "white" : "black",
      }),
    });
    const data = (await response.json().catch(() => null)) as { game?: { id: string }; message?: string } | null;
    setBusy(false);
    if (!response.ok || !data?.game) {
      setError(data?.message ?? "Не удалось начать следующую партию.");
      return;
    }
    router.push(`/play/bot/${data.game.id}`);
  }

  const userMs = game.playerColor === "w" ? game.whiteMs : game.blackMs;
  const botMs = game.playerColor === "w" ? game.blackMs : game.whiteMs;
  const serverSans = useMemo(() => game.moves.map((move) => move.san), [game.moves]);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <ChessGame
        key={game.id}
        persistKey={game.id}
        initialFen={game.startFen}
        serverSans={serverSans}
        playerColor={game.playerColor}
        allowMove={game.status === "active" && game.yourTurn && !busy}
        localControls={false}
        onMoveRequest={sendMove}
      />
      <div className="grid gap-4">
        <Card className="p-5">
          <p className="eyebrow">Соперник</p>
          <h1 className="display mt-2 text-3xl">{game.botName}</h1>
          <p className="muted mt-2 text-sm">около {game.botElo}</p>
          <p className="mt-3 text-sm">Вы: {formatClock(userMs)}</p>
          <p className="text-sm">Бот: {formatClock(botMs)}</p>
          {game.greeting ? <p className="mt-3 text-sm leading-6">{game.greeting}</p> : null}
          {game.reaction ? <p className="mt-2 text-sm leading-6">{game.reaction}</p> : null}
          {game.status === "finished" ? (
            <>
              <p className="mt-3 font-bold">
                {game.outcomeForUser === "win" ? "Вы победили" : game.outcomeForUser === "loss" ? "Победил бот" : "Ничья"}
              </p>
              <div className="mt-3">
                <AnalyzeGameButton
                  startFen={game.startFen}
                  moves={game.moves.map((move) => move.san)}
                  whiteName={game.playerColor === "w" ? "Вы" : game.botName}
                  blackName={game.playerColor === "b" ? "Вы" : game.botName}
                  result={
                    game.outcomeForUser === "draw"
                      ? "1/2-1/2"
                      : game.outcomeForUser === "win"
                        ? game.playerColor === "w"
                          ? "1-0"
                          : "0-1"
                        : game.playerColor === "w"
                          ? "0-1"
                          : "1-0"
                  }
                />
              </div>
            </>
          ) : (
            <p className="muted mt-3 text-sm">{game.yourTurn ? "Ваш ход" : "Бот думает"}</p>
          )}
          {error ? <p className="mt-2 text-sm text-[var(--clay)]">{error}</p> : null}
        </Card>
        <Card className="p-5">
          <h2 className="display text-2xl">Ходы</h2>
          <ol className="mt-3 grid gap-1 text-sm">
            {game.moves.map((move) => (
              <li key={move.ply}>
                {move.ply}. {move.san}
              </li>
            ))}
          </ol>
        </Card>
        {game.status === "active" ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => act("offer-draw")} disabled={busy}>
              Предложить ничью
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => act("claim-draw")} disabled={busy}>
              Потребовать ничью
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => act("resign")} disabled={busy}>
              Сдаться
            </button>
          </div>
        ) : null}
        {game.series && game.series.status === "active" && game.status === "finished" ? (
          <button type="button" className="btn btn-primary" onClick={nextSeries} disabled={busy}>
            Следующая партия серии
          </button>
        ) : null}
        {game.series ? (
          <p className="text-sm">
            Серия: вы {game.series.userWins}, бот {game.series.botWins}, ничьи {game.series.draws}. До {game.series.targetWins} побед.
          </p>
        ) : null}
      </div>
    </div>
  );
}
