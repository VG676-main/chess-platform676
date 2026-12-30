"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Chess, type Square } from "chess.js";
import { useAppearance } from "@/components/customize/AppearanceProvider";
import { PieceMark } from "@/components/customize/PieceMark";
import { legalTargets } from "@/lib/chess/rules";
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

export function PuzzleBoard({
  fen,
  orientation,
  disabled,
  lastMove,
  onMove,
}: {
  fen: string;
  orientation: "white" | "black";
  disabled: boolean;
  lastMove: { from: Square; to: Square } | null;
  onMove: (move: { from: Square; to: Square; promotion?: "q" | "r" | "b" | "n" }) => void;
}) {
  const appearance = useAppearance();
  const mode = useSyncExternalStore(subscribeBoardMode, readBoardMode, serverBoardMode);
  const savedOrientation = useSyncExternalStore(
    subscribeBoardOrientation,
    () => readBoardOrientation("puzzles", orientation),
    () => orientation,
  );
  const [selected, setSelected] = useState<Square | null>(null);
  const game = useMemo(() => new Chess(fen), [fen]);
  const targets = selected ? legalTargets(game, selected) : [];
  const ranks = savedOrientation === "white" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = savedOrientation === "white" ? [...FILES] : [...FILES].reverse();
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
  const board = boardById(appearance.boardId);
  const pieces = pieceSetById(appearance.pieceSetId);

  function choose(square: Square) {
    if (disabled) return;
    const piece = game.get(square);
    if (selected) {
      if (selected === square) {
        setSelected(null);
        return;
      }
      if (piece && piece.color === game.turn()) {
        setSelected(square);
        return;
      }
      if (targets.includes(square)) {
        const moving = game.get(selected);
        const promotion = moving?.type === "p" && (square.endsWith("8") || square.endsWith("1")) ? "q" : undefined;
        onMove({ from: selected, to: square, promotion });
        setSelected(null);
        return;
      }
    }
    if (piece && piece.color === game.turn()) setSelected(square);
  }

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
        <button type="button" className="btn btn-secondary" onClick={() => writeBoardOrientation("puzzles", savedOrientation === "white" ? "black" : "white")}>
          Перевернуть доску
        </button>
      </div>
      <div className="relative mx-auto w-full max-w-[560px]">
        {mode === "2d" ? (
          <div className="grid grid-cols-8 overflow-hidden rounded-[16px] border border-black/10">
            {ranks.flatMap((rank) =>
              files.map((file) => {
                const square = `${file}${rank}` as Square;
                const dark = (FILES.indexOf(file) + rank) % 2 === 1;
                const color = dark ? appearance.colors.dark : appearance.colors.light;
                const piece = game.get(square);
                const texture = boardTextureUrl(board.pattern, color, FILES.indexOf(file) * 8 + rank);
                const marked = selected === square || targets.includes(square) || lastMove?.from === square || lastMove?.to === square || checkSquare === square;
                return (
                  <button
                    key={square}
                    type="button"
                    className="relative grid aspect-square place-items-center"
                    style={{
                      backgroundColor: color,
                      backgroundImage: texture ? `url(${texture})` : undefined,
                      backgroundSize: "cover",
                      boxShadow: marked ? `inset 0 0 0 3px ${checkSquare === square ? appearance.colors.check : appearance.colors.highlight}` : undefined,
                    }}
                    onClick={() => choose(square)}
                    aria-label={square}
                  >
                    {piece ? (
                      <PieceMark
                        type={piece.type}
                        color={piece.color}
                        silhouette={pieces.silhouette}
                        fill={piece.color === "w" ? appearance.colors.whitePiece : appearance.colors.blackPiece}
                      />
                    ) : null}
                  </button>
                );
              }),
            )}
          </div>
        ) : (
          <Board3D
            pieces={tokens}
            selected={selected}
            targets={targets}
            lastMove={lastMove}
            captureSquare={null}
            checkSquare={checkSquare}
            mate={game.isCheckmate()}
            mateLabel={game.isCheckmate() ? "Мат" : ""}
            orientation={savedOrientation}
            mode={mode === "hybrid" ? "hybrid" : "3d"}
            canPick={(square) => !disabled && Boolean(game.get(square)?.color === game.turn() || (selected && targets.includes(square)))}
            onSquare={(square) => choose(square)}
            onDrop={(from, to) => {
              if (!disabled) onMove({ from, to });
            }}
          />
        )}
      </div>
    </div>
  );
}
