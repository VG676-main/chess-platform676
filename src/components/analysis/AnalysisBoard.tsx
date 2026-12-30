"use client";

import dynamic from "next/dynamic";
import { useMemo, useSyncExternalStore } from "react";
import { Chess, type Square } from "chess.js";
import { useAppearance } from "@/components/customize/AppearanceProvider";
import { PieceMark } from "@/components/customize/PieceMark";
import {
  readBoardMode,
  readBoardOrientation,
  serverBoardMode,
  subscribeBoardMode,
  subscribeBoardOrientation,
  writeBoardMode,
  writeBoardOrientation,
} from "@/lib/chess/board-view";
import { boardById, pieceSetById } from "@/lib/customize/catalog";
import { boardTextureUrl } from "@/lib/customize/textures";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

const Board3D = dynamic(() => import("@/components/chess/Board3D").then((module) => module.Board3D), {
  ssr: false,
  loading: () => <div className="grid aspect-square place-items-center rounded-[16px] bg-[var(--paper)] text-sm">Собираем объёмную доску…</div>,
});

export type BoardArrow = { from: Square; to: Square; kind: "played" | "best" | "reply" };

function center(square: Square, orientation: "white" | "black") {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]);
  const col = orientation === "white" ? file : 7 - file;
  const row = orientation === "white" ? 8 - rank : rank - 1;
  return { x: (col + 0.5) * 12.5, y: (row + 0.5) * 12.5 };
}

const arrowColor = {
  played: "#9a4b32",
  best: "#1f6a52",
  reply: "#315f8c",
} as const;

export function AnalysisBoard({
  fen,
  lastMove,
  highlights,
  arrows,
}: {
  fen: string;
  lastMove: { from: Square; to: Square } | null;
  highlights: Square[];
  arrows: BoardArrow[];
}) {
  const appearance = useAppearance();
  const mode = useSyncExternalStore(subscribeBoardMode, readBoardMode, serverBoardMode);
  const orientation = useSyncExternalStore(
    subscribeBoardOrientation,
    () => readBoardOrientation("analysis", "white"),
    () => "white" as const,
  );
  const board = boardById(appearance.boardId);
  const pieces = pieceSetById(appearance.pieceSetId);
  const game = useMemo(() => new Chess(fen), [fen]);
  const ranks = orientation === "white" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === "white" ? [...FILES] : [...FILES].reverse();
  const tokens = useMemo(() => {
    const next = [];
    for (const row of game.board()) {
      for (const piece of row) {
        if (!piece) continue;
        next.push({ id: `${piece.color}${piece.type}${piece.square}`, square: piece.square, type: piece.type, color: piece.color });
      }
    }
    return next;
  }, [game]);
  const kingSquare = tokens.find((token) => token.type === "k" && token.color === game.turn())?.square ?? null;
  const checkSquare = game.isCheck() ? kingSquare : null;

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Режим доски">
        {(
          [
            ["2d", "2D"],
            ["3d", "3D"],
            ["hybrid", "Hybrid"],
          ] as const
        ).map(([value, label]) => (
          <button key={value} type="button" className={mode === value ? "btn btn-primary" : "btn btn-secondary"} aria-pressed={mode === value} onClick={() => writeBoardMode(value)}>
            {label}
          </button>
        ))}
        <button type="button" className="btn btn-secondary" onClick={() => writeBoardOrientation("analysis", orientation === "white" ? "black" : "white")}>
          Перевернуть доску
        </button>
      </div>
      <div className="relative mx-auto w-full max-w-[560px]">
        {mode === "2d" ? (
          <div className="relative grid grid-cols-8 overflow-hidden rounded-[16px] border border-black/10">
            {ranks.flatMap((rank) =>
              files.map((file) => {
                const square = `${file}${rank}` as Square;
                const dark = (FILES.indexOf(file) + rank) % 2 === 1;
                const color = dark ? appearance.colors.dark : appearance.colors.light;
                const piece = game.get(square);
                const texture = boardTextureUrl(board.pattern, color, FILES.indexOf(file) * 8 + rank);
                const marked = highlights.includes(square) || lastMove?.from === square || lastMove?.to === square || checkSquare === square;
                return (
                  <div
                    key={square}
                    className="relative grid aspect-square place-items-center"
                    style={{
                      backgroundColor: color,
                      backgroundImage: texture ? `url(${texture})` : undefined,
                      backgroundSize: "cover",
                      boxShadow: marked ? `inset 0 0 0 3px ${checkSquare === square ? appearance.colors.check : appearance.colors.highlight}` : undefined,
                    }}
                  >
                    {piece ? (
                      <PieceMark
                        type={piece.type}
                        color={piece.color}
                        silhouette={pieces.silhouette}
                        fill={piece.color === "w" ? appearance.colors.whitePiece : appearance.colors.blackPiece}
                      />
                    ) : null}
                  </div>
                );
              }),
            )}
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                {arrows.map((arrow, index) => (
                  <marker key={`${arrow.kind}-${index}`} id={`arrow-${arrow.kind}-${index}`} markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
                    <path d="M0,0 L4,2 L0,4 Z" fill={arrowColor[arrow.kind]} />
                  </marker>
                ))}
              </defs>
              {arrows.map((arrow, index) => {
                const from = center(arrow.from, orientation);
                const to = center(arrow.to, orientation);
                return (
                  <line
                    key={`${arrow.kind}-${arrow.from}-${arrow.to}-${index}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={arrowColor[arrow.kind]}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    markerEnd={`url(#arrow-${arrow.kind}-${index})`}
                    opacity="0.9"
                  />
                );
              })}
            </svg>
          </div>
        ) : (
          <Board3D
            pieces={tokens}
            selected={null}
            targets={highlights}
            lastMove={lastMove}
            captureSquare={null}
            checkSquare={checkSquare}
            mate={game.isCheckmate()}
            mateLabel={game.isCheckmate() ? "Мат" : ""}
            orientation={orientation}
            mode={mode === "hybrid" ? "hybrid" : "3d"}
            canPick={() => false}
            onSquare={() => undefined}
            onDrop={() => undefined}
          />
        )}
      </div>
      <p className="muted text-xs leading-5">Стрелки: красная — сыгранный ход, зелёная — лучший ход в текущей позиции, синяя — другой вариант движка.</p>
    </div>
  );
}
