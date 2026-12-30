"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Chess, type Square } from "chess.js";
import { Card } from "@/components/ui/Card";
import { pieceGlyph } from "@/lib/chess/rules";
import { replayPosition } from "@/lib/chess/pgn";
import type { HistoryDetail } from "@/server/history";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Moscow",
  }).format(new Date(value));
}

function outcomeLabel(outcome: HistoryDetail["outcome"]) {
  if (outcome === "win") return "Победа";
  if (outcome === "loss") return "Поражение";
  return "Ничья";
}

export function GameReplay({ game }: { game: HistoryDetail }) {
  const [ply, setPly] = useState(0);
  const [copied, setCopied] = useState(false);
  const fen = useMemo(() => replayPosition(game.startFen, game.moves, ply), [game, ply]);
  const board = useMemo(() => new Chess(fen), [fen]);
  const orientation = game.playerColor === "b" ? "black" : "white";
  const ranks = orientation === "white" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === "white" ? [...FILES] : [...FILES].reverse();

  async function copyPgn() {
    await navigator.clipboard.writeText(game.pgn);
    setCopied(true);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div className="grid grid-cols-8 overflow-hidden rounded-[16px]" role="grid" aria-label="Повтор партии">
          {ranks.flatMap((rank) =>
            files.map((file) => {
              const square = `${file}${rank}` as Square;
              const piece = board.get(square);
              const dark = (FILES.indexOf(file) + rank) % 2 === 0;
              return (
                <div
                  key={square}
                  className={`grid aspect-square place-items-center text-[clamp(1.4rem,4.6vw,2.35rem)] ${
                    dark ? "bg-[var(--board-dark)]" : "bg-[var(--board-light)]"
                  } ${piece?.color === "b" ? "text-[#1d2a24]" : "text-[#f7fbf8]"}`}
                >
                  {piece ? pieceGlyph(piece.type, piece.color) : null}
                </div>
              );
            }),
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => setPly(0)}>
            В начало
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setPly((value) => Math.max(0, value - 1))}>
            Назад
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setPly((value) => Math.min(game.moves.length, value + 1))}
          >
            Вперёд
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setPly(game.moves.length)}>
            В конец
          </button>
        </div>
        <p className="muted mt-3 text-sm">
          Ход {ply} из {game.moves.length}
        </p>
      </div>
      <div className="grid gap-4">
        <Card className="p-5">
          <p className="eyebrow">Завершённая партия</p>
          <h1 className="display mt-2 text-3xl">
            {game.whiteName} — {game.blackName}
          </h1>
          <p className="mt-2 text-sm">
            {outcomeLabel(game.outcome)} · {game.result}
          </p>
          <p className="muted mt-2 text-sm">
            Белые: {game.whiteName}, рейтинг {game.whiteRating ?? "—"}
          </p>
          <p className="muted text-sm">
            Чёрные: {game.blackName}, рейтинг {game.blackRating ?? "—"}
          </p>
          <p className="muted mt-2 text-sm">Начало: {formatDate(game.startedAt)}</p>
          <p className="muted text-sm">Окончание: {formatDate(game.finishedAt)}</p>
          <p className="muted text-sm">Ходов: {game.moveCount}</p>
          <p className="muted mt-2 break-all text-sm">Финальная позиция: {game.finalFen}</p>
          <button type="button" className="btn btn-primary mt-4" onClick={() => void copyPgn()}>
            {copied ? "PGN скопирован" : "Скопировать PGN"}
          </button>
          <Link href={`/analysis?history=${game.id}`} className="btn btn-secondary mt-3">
            Анализировать партию
          </Link>
        </Card>
        <Card className="p-5">
          <h2 className="display text-2xl">Нотация</h2>
          <ol className="mt-3 grid gap-1 text-sm">
            {game.moves.map((san, index) => (
              <li key={`${san}-${index}`}>
                <button
                  type="button"
                  className={`text-left ${ply === index + 1 ? "font-bold" : ""}`}
                  onClick={() => setPly(index + 1)}
                >
                  {index % 2 === 0 ? `${Math.floor(index / 2) + 1}. ` : ""}
                  {san}
                </button>
              </li>
            ))}
          </ol>
          {game.moves.length === 0 ? <p className="muted mt-2 text-sm">Ходов не было.</p> : null}
        </Card>
        <Card className="p-5">
          <h2 className="display text-2xl">PGN</h2>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-sm">{game.pgn}</pre>
        </Card>
      </div>
    </div>
  );
}
