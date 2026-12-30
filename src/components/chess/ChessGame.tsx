"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";
import dynamic from "next/dynamic";
import type { Color, Move, PieceSymbol, Square } from "chess.js";
import { useRouter } from "next/navigation";
import { useAppearance } from "@/components/customize/AppearanceProvider";
import { buildPgn } from "@/lib/chess/pgn";
import { PieceMark } from "@/components/customize/PieceMark";
import { BoardEffects } from "@/components/chess/BoardEffects";
import { Card } from "@/components/ui/Card";
import { boardById, pieceSetById } from "@/lib/customize/catalog";
import { effectIntensityFor } from "@/lib/customize/appearance";
import { playChessSound } from "@/lib/customize/sounds";
import { boardTextureUrl } from "@/lib/customize/textures";
import {
  readBoardMode,
  readBoardOrientation,
  serverBoardMode,
  subscribeBoardMode,
  subscribeBoardOrientation,
  writeBoardMode,
  writeBoardOrientation,
} from "@/lib/chess/board-view";
import {
  createGame,
  getOutcome,
  isFinished,
  kingSquare,
  legalTargets,
  outcomeLabel,
  promotionChoices,
  tryMove,
  type GameOutcome,
  type PromotionPiece,
} from "@/lib/chess/rules";

const Board3D = dynamic(() => import("./Board3D").then((module) => module.Board3D), {
  ssr: false,
  loading: () => <p className="muted p-6 text-sm">Готовим объёмную доску…</p>,
});

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const DEFAULT_FEN = createGame().fen();
const PROMOTIONS: { piece: PromotionPiece; label: string }[] = [
  { piece: "q", label: "Ферзь" },
  { piece: "r", label: "Ладья" },
  { piece: "b", label: "Слон" },
  { piece: "n", label: "Конь" },
];

type Orientation = "white" | "black";
type PieceToken = {
  id: string;
  square: Square;
  type: PieceSymbol;
  color: Color;
};
type BoardView = {
  fen: string;
  turn: Color;
  outcome: GameOutcome;
  history: Move[];
  checkKing: Square | null;
};
type PendingPromotion = { from: Square; to: Square };
type DragState = { from: Square; x: number; y: number };

export type RemoteMoveRequest = {
  from: Square;
  to: Square;
  promotion?: PromotionPiece;
};

function gameFromSans(startFen: string, sans?: string[]) {
  const game = createGame(startFen);
  for (const san of sans ?? []) {
    game.move(san);
  }
  return game;
}

function readView(
  game: ReturnType<typeof createGame>,
  startFen: string,
): BoardView {
  const outcome = getOutcome(game, startFen);
  return {
    fen: game.fen(),
    turn: game.turn(),
    outcome,
    history: game.history({ verbose: true }),
    checkKing: game.isCheck() ? kingSquare(game, game.turn()) : null,
  };
}

function tokensFromGame(game: ReturnType<typeof createGame>): PieceToken[] {
  const tokens: PieceToken[] = [];
  for (const row of game.board()) {
    for (const cell of row) {
      if (!cell) continue;
      tokens.push({
        id: `${cell.color}${cell.type}${cell.square}`,
        square: cell.square,
        type: cell.type,
        color: cell.color,
      });
    }
  }
  return tokens;
}

function applyMoveToTokens(tokens: PieceToken[], move: Move): PieceToken[] {
  let next = tokens.filter((token) => token.square !== move.to);

  if (move.flags.includes("e")) {
    const captured = `${move.to[0]}${move.from[1]}` as Square;
    next = next.filter((token) => token.square !== captured);
  }

  next = next.map((token) => {
    if (token.square !== move.from) return token;
    return {
      ...token,
      square: move.to,
      type: move.promotion ?? token.type,
    };
  });

  if (move.flags.includes("k") || move.flags.includes("q")) {
    const rookFrom = (
      move.color === "w"
        ? move.flags.includes("k")
          ? "h1"
          : "a1"
        : move.flags.includes("k")
          ? "h8"
          : "a8"
    ) as Square;
    const rookTo = (
      move.color === "w"
        ? move.flags.includes("k")
          ? "f1"
          : "d1"
        : move.flags.includes("k")
          ? "f8"
          : "d8"
    ) as Square;
    next = next.map((token) =>
      token.square === rookFrom ? { ...token, square: rookTo } : token,
    );
  }

  return next;
}

function squarePoint(square: Square, orientation: Orientation) {
  const file = FILES.indexOf(square[0] as (typeof FILES)[number]);
  const rank = Number(square[1]);
  return {
    col: orientation === "white" ? file : 7 - file,
    row: orientation === "white" ? 8 - rank : rank - 1,
  };
}

function squareFromPoint(
  board: HTMLElement,
  clientX: number,
  clientY: number,
  orientation: Orientation,
): Square | null {
  const rect = board.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const col = Math.floor(((clientX - rect.left) / rect.width) * 8);
  const row = Math.floor(((clientY - rect.top) / rect.height) * 8);
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  const file = orientation === "white" ? col : 7 - col;
  const rank = orientation === "white" ? 8 - row : row + 1;
  return `${FILES[file]}${rank}` as Square;
}

function statusText(outcome: GameOutcome, claimedDraw: string | null): string {
  if (claimedDraw) return claimedDraw;
  if (outcome.kind === "playing") return "Партия продолжается";
  return outcomeLabel(outcome);
}

export function ChessGame({
  initialFen = DEFAULT_FEN,
  serverSans,
  playerColor,
  allowMove = true,
  onMoveRequest,
  localControls = true,
  persistKey = "local",
}: {
  initialFen?: string;
  serverSans?: string[];
  playerColor?: Color;
  allowMove?: boolean;
  onMoveRequest?: (move: RemoteMoveRequest) => Promise<boolean>;
  localControls?: boolean;
  persistKey?: string;
}) {
  const gameRef = useRef<ReturnType<typeof createGame> | null>(null);
  const startFenRef = useRef(initialFen);
  const serverSansRef = useRef(serverSans);
  const boardRef = useRef<HTMLDivElement>(null);
  const dragOrigin = useRef<{ from: Square; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  const [view, setView] = useState<BoardView>(() =>
    readView(gameFromSans(initialFen, serverSans), initialFen),
  );
  const [tokens, setTokens] = useState<PieceToken[]>(() =>
    tokensFromGame(gameFromSans(initialFen, serverSans)),
  );
  const [selected, setSelected] = useState<Square | null>(null);
  const [targets, setTargets] = useState<Square[]>([]);
  const defaultOrientation: Orientation = playerColor === "b" ? "black" : "white";
  const orientation = useSyncExternalStore(
    subscribeBoardOrientation,
    () => readBoardOrientation(persistKey, defaultOrientation),
    () => defaultOrientation,
  );
  const mode = useSyncExternalStore(subscribeBoardMode, readBoardMode, serverBoardMode);
  const appearance = useAppearance();
  const router = useRouter();
  const texturesReady = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const boardStyle = boardById(appearance.boardId);
  const pieceStyle = pieceSetById(appearance.pieceSetId);
  const [pending, setPending] = useState<PendingPromotion | null>(null);
  const [promotionOptions, setPromotionOptions] = useState<PromotionPiece[]>([]);
  const [claimedDraw, setClaimedDraw] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [drag, setDrag] = useState<DragState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const finished = isFinished(view.outcome) || Boolean(claimedDraw);
  const canAct =
    allowMove &&
    !submitting &&
    (!playerColor || view.turn === playerColor);
  const lastMove = view.history.at(-1);
  const heardMoves = useRef(view.history.length);
  useEffect(() => {
    if (view.history.length <= heardMoves.current) {
      heardMoves.current = view.history.length;
      return;
    }
    heardMoves.current = view.history.length;
    const played = view.history.at(-1);
    if (!played) return;
    if (view.outcome.kind !== "playing" && view.outcome.kind !== "check") playChessSound("end", appearance);
    else if (view.checkKing) playChessSound("check", appearance);
    else if (played.captured) playChessSound("capture", appearance);
    else if (played.flags.includes("k") || played.flags.includes("q")) playChessSound("castle", appearance);
    else if (played.promotion) playChessSound("promote", appearance);
    else playChessSound("move", appearance);
  }, [appearance, view.checkKing, view.history, view.outcome.kind]);
  const captureSquare = lastMove?.captured
    ? lastMove.flags.includes("e")
      ? (`${lastMove.to[0]}${lastMove.from[1]}` as Square)
      : lastMove.to
    : null;
  const mate = view.outcome.kind === "checkmate";

  const squares = useMemo(() => {
    const ranks =
      orientation === "white" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
    const files = orientation === "white" ? [...FILES] : [...FILES].reverse();
    return ranks.flatMap((rank) =>
      files.map((file) => `${file}${rank}` as Square),
    );
  }, [orientation]);

  const serverSansKey = serverSans?.join("\n") ?? "";
  const appliedSansKey = useRef<string | null>(null);

  useEffect(() => {
    if (!serverSans) return;
    if (appliedSansKey.current === serverSansKey) return;
    appliedSansKey.current = serverSansKey;
    const previous = gameRef.current;
    const next = gameFromSans(startFenRef.current, serverSans);
    const previousCount = previous?.history().length ?? 0;
    gameRef.current = next;
    setView(readView(next, startFenRef.current));
    if (previous && next.history().length >= previousCount) {
      const played = next.history({ verbose: true }).slice(previousCount);
      if (played.length > 0) {
        setTokens((current) => played.reduce((tokens, move) => applyMoveToTokens(tokens, move), current));
      }
    } else {
      setTokens(tokensFromGame(next));
    }
    setSelected(null);
    setTargets([]);
    setPending(null);
    setPromotionOptions([]);
    setDrag(null);
  }, [serverSans, serverSansKey]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelected(null);
        setTargets([]);
        setPending(null);
        setPromotionOptions([]);
        setDrag(null);
        dragOrigin.current = null;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function game() {
    if (!gameRef.current) {
      gameRef.current = gameFromSans(startFenRef.current, serverSansRef.current);
    }
    return gameRef.current;
  }

  function clearSelection() {
    setSelected(null);
    setTargets([]);
  }

  function selectSquare(square: Square) {
    const current = game();
    setSelected(square);
    setTargets(legalTargets(current, square));
    setMessage("");
  }

  async function commitMove(from: Square, to: Square, promotion?: PromotionPiece) {
    if (finished || claimedDraw || !canAct) return;
    const current = game();
    const preview = createGame(current.fen());
    const probe = tryMove(preview, from, to, promotion);
    if (!probe.ok) {
      if (probe.reason === "promotion-required") {
        setPending({ from, to });
        setPromotionOptions(promotionChoices(current, from, to));
        return;
      }
      setMessage("Этот ход недопустим по правилам шахмат.");
      clearSelection();
      return;
    }

    if (onMoveRequest) {
      setSubmitting(true);
      const accepted = await onMoveRequest({ from, to, promotion });
      setSubmitting(false);
      if (!accepted) {
        setMessage("Сервер не принял ход. Позиция обновлена.");
      }
      clearSelection();
      setPending(null);
      setPromotionOptions([]);
      return;
    }

    const result = tryMove(current, from, to, promotion, startFenRef.current);
    if (!result.ok) {
      if (result.reason === "promotion-required") {
        setPending({ from, to });
        setPromotionOptions(promotionChoices(current, from, to));
        return;
      }
      setMessage(
        result.reason === "game-over"
          ? "Партия уже завершена."
          : "Этот ход недопустим по правилам шахмат.",
      );
      clearSelection();
      return;
    }

    const played = current.history({ verbose: true }).at(-1);
    if (played) {
      setTokens((currentTokens) => applyMoveToTokens(currentTokens, played));
    }
    setView(readView(current, startFenRef.current));
    clearSelection();
    setPending(null);
    setPromotionOptions([]);
    setMessage("");
  }

  function activateSquare(square: Square) {
    if (finished || pending || !canAct) return;
    const piece = tokens.find((token) => token.square === square);

    if (selected) {
      if (selected === square) {
        clearSelection();
        return;
      }
      if (piece && piece.color === view.turn) {
        selectSquare(square);
        return;
      }
      commitMove(selected, square);
      return;
    }

    if (piece && piece.color === view.turn) {
      selectSquare(square);
    }
  }

  function onPointerDown(square: Square, event: ReactPointerEvent<HTMLButtonElement>) {
    if (finished || pending || !canAct) return;
    const piece = tokens.find((token) => token.square === square);
    if (!piece || piece.color !== view.turn) return;
    if (playerColor && piece.color !== playerColor) return;
    dragOrigin.current = { from: square, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const origin = dragOrigin.current;
    const board = boardRef.current;
    if (!origin || !board) return;
    const distance = Math.hypot(
      event.clientX - origin.x,
      event.clientY - origin.y,
    );
    if (distance < 6 && !drag) return;
    const rect = board.getBoundingClientRect();
    setDrag({
      from: origin.from,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
    if (selected !== origin.from) {
      selectSquare(origin.from);
    }
  }

  function onPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const origin = dragOrigin.current;
    const board = boardRef.current;
    dragOrigin.current = null;
    setDrag(null);
    if (!origin || !board) return;

    const to = squareFromPoint(board, event.clientX, event.clientY, orientation);
    if (to && to !== origin.from) {
      suppressClick.current = true;
      commitMove(origin.from, to);
    }
  }

  function claimDraw() {
    if (view.outcome.kind === "threefold" || view.outcome.kind === "fifty") {
      setClaimedDraw(
        view.outcome.kind === "threefold"
          ? "Ничья по троекратному повторению позиции"
          : "Ничья по правилу 50 ходов",
      );
      clearSelection();
    }
  }

  function resetGame() {
    const fresh = createGame(startFenRef.current);
    gameRef.current = fresh;
    setView(readView(fresh, startFenRef.current));
    setTokens(tokensFromGame(fresh));
    clearSelection();
    setPending(null);
    setPromotionOptions([]);
    setClaimedDraw(null);
    setMessage("");
    setDrag(null);
  }

  const notation = [];
  for (let index = 0; index < view.history.length; index += 2) {
    notation.push({
      number: index / 2 + 1,
      white: view.history[index]?.san ?? "",
      black: view.history[index + 1]?.san ?? "",
    });
  }

  const draggedPiece = drag
    ? tokens.find((token) => token.square === drag.from)
    : null;
  const topColor: Color = orientation === "white" ? "b" : "w";
  const bottomColor: Color = orientation === "white" ? "w" : "b";

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-3">
        <PlayerBar
          name={topColor === "w" ? "Белые" : "Чёрные"}
          detail={!finished && view.turn === topColor ? "Ход" : "Ожидание"}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Режим доски">
          {(
            [
              ["2d", "2D"],
              ["3d", "3D"],
              ["hybrid", "Hybrid"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={mode === value ? "btn btn-primary" : "btn btn-secondary"}
              aria-pressed={mode === value}
              onClick={() => writeBoardMode(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex justify-center">
          <div className="relative w-full max-w-[560px] rounded-[22px] border border-[var(--line-strong)] bg-[var(--paper)] p-2 shadow-[var(--shadow)]">
            {mode === "2d" ? (
            <div
              ref={boardRef}
              className="relative grid grid-cols-8 overflow-visible rounded-[16px] touch-none"
              role="grid"
              aria-label="Шахматная доска"
            >
              {squares.map((square, index) => {
                const { col, row } = {
                  col: index % 8,
                  row: Math.floor(index / 8),
                };
                const file = square.charCodeAt(0) - 97;
                const rank = Number(square[1]);
                const dark = (file + rank) % 2 === 1;
                const squareColor = dark ? appearance.colors.dark : appearance.colors.light;
                const texture = texturesReady ? boardTextureUrl(boardStyle.pattern, squareColor, file * 8 + rank) : "";
                const occupied = tokens.some((token) => token.square === square);
                const isTarget = targets.includes(square);
                const isLast =
                  lastMove?.from === square || lastMove?.to === square;
                const isSelected = selected === square;
                const isCheck = view.checkKing === square && !finished;
                const showRank = col === 0;
                const showFile = row === 7;

                return (
                  <button
                    key={square}
                    type="button"
                    role="gridcell"
                    aria-label={square}
                    className="relative aspect-square"
                    style={{
                      backgroundColor: squareColor,
                      backgroundImage: texture ? `url(${texture})` : undefined,
                      backgroundSize: "cover",
                    }}
                    onClick={() => {
                      if (suppressClick.current) {
                        suppressClick.current = false;
                        return;
                      }
                      activateSquare(square);
                    }}
                    onPointerDown={(event) => onPointerDown(square, event)}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={() => {
                      dragOrigin.current = null;
                      setDrag(null);
                    }}
                  >
                    {isLast ? (
                      <span className="absolute inset-0" style={{ background: appearance.colors.lastMove, opacity: 0.38 }} />
                    ) : null}
                    {isSelected ? (
                      <span className="absolute inset-0" style={{ background: appearance.colors.highlight, opacity: 0.34 }} />
                    ) : null}
                    {isCheck ? (
                      <span className="absolute inset-0" style={{ background: appearance.colors.check, opacity: 0.45 }} />
                    ) : null}
                    {showRank ? (
                      <span
                        className={`absolute left-1 top-0.5 text-[9px] font-bold ${
                          dark
                            ? "text-[var(--board-light)]"
                            : "text-[var(--board-dark)]"
                        }`}
                      >
                        {square[1]}
                      </span>
                    ) : null}
                    {showFile ? (
                      <span
                        className={`absolute bottom-0.5 right-1 text-[9px] font-bold ${
                          dark
                            ? "text-[var(--board-light)]"
                            : "text-[var(--board-dark)]"
                        }`}
                      >
                        {square[0]}
                      </span>
                    ) : null}
                    {isTarget ? (
                      <span
                        className={`pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                          occupied
                            ? "h-[78%] w-[78%] border-[3px] border-[rgba(28,36,33,0.35)]"
                            : "h-3 w-3 bg-[rgba(28,36,33,0.28)]"
                        }`}
                      />
                    ) : null}
                  </button>
                );
              })}

              <div className="pointer-events-none absolute inset-0">
                {tokens.map((token) => {
                  const { col, row } = squarePoint(token.square, orientation);
                  const hidden = drag?.from === token.square;
                  return (
                    <span
                      key={token.id}
                      className={`piece-token absolute grid place-items-center text-[clamp(1.4rem,4.6vw,2.35rem)] leading-none ${
                        appearance.moveEffectId === "landing" &&
                        appearance.effectIntensity > 0 &&
                        lastMove?.to === token.square
                          ? "piece-land"
                          : ""
                      }`}
                      style={{
                        width: "12.5%",
                        height: "12.5%",
                        left: `${col * 12.5}%`,
                        top: `${row * 12.5}%`,
                        opacity: hidden ? 0 : 1,
                        color: token.color === "w" ? appearance.colors.whitePiece : appearance.colors.blackPiece,
                        transition:
                          appearance.moveEffectId === "none" || appearance.effectIntensity === 0
                            ? "none"
                            : "left 180ms cubic-bezier(0.2, 0.8, 0.2, 1), top 180ms cubic-bezier(0.2, 0.8, 0.2, 1)",
                      }}
                    >
                      <PieceMark
                        type={token.type}
                        color={token.color}
                        silhouette={pieceStyle.silhouette}
                        fill={token.color === "w" ? appearance.colors.whitePiece : appearance.colors.blackPiece}
                      />
                    </span>
                  );
                })}
                {drag && draggedPiece ? (
                  <span
                    className="absolute z-20 grid h-[12.5%] w-[12.5%] place-items-center text-[clamp(1.4rem,4.6vw,2.35rem)] leading-none"
                    style={{
                      left: drag.x,
                      top: drag.y,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    <PieceMark
                      type={draggedPiece.type}
                      color={draggedPiece.color}
                      silhouette={pieceStyle.silhouette}
                      fill={draggedPiece.color === "w" ? appearance.colors.whitePiece : appearance.colors.blackPiece}
                    />
                  </span>
                ) : null}
              </div>
              <BoardEffects
                orientation={orientation}
                lastMove={lastMove ? { from: lastMove.from, to: lastMove.to } : null}
                captureSquare={captureSquare}
                checkSquare={finished ? null : view.checkKing}
                mate={mate}
                mateLabel={statusText(view.outcome, claimedDraw)}
                moveEffectId={appearance.moveEffectId}
                captureEffectId={appearance.captureEffectId}
                checkEffectId={appearance.checkEffectId}
                mateEffectId={appearance.mateEffectId}
                environmentEffectId={appearance.environmentEffectId}
                intensity={effectIntensityFor(appearance)}
                accent={appearance.colors.accent}
              />
            </div>
            ) : (
              <Board3D
                pieces={tokens}
                selected={selected}
                targets={targets}
                lastMove={lastMove ? { from: lastMove.from, to: lastMove.to } : null}
                captureSquare={captureSquare}
                checkSquare={finished ? null : view.checkKing}
                mate={mate}
                mateLabel={statusText(view.outcome, claimedDraw)}
                orientation={orientation}
                mode={mode === "hybrid" ? "hybrid" : "3d"}
                canPick={(square) => {
                  if (!canAct || finished || pending) return false;
                  const piece = tokens.find((token) => token.square === square);
                  return Boolean(piece && piece.color === view.turn && (!playerColor || piece.color === playerColor));
                }}
                onSquare={activateSquare}
                onDrop={(from, to) => {
                  void commitMove(from, to);
                }}
              />
            )}

            {pending ? (
              <div className="absolute inset-0 z-30 grid place-items-center rounded-[22px] bg-[rgba(28,36,33,0.35)] p-4">
                <div
                  className="card w-full max-w-xs p-4"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="promotion-title"
                >
                  <p id="promotion-title" className="font-bold">
                    Превращение пешки
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {PROMOTIONS.filter((item) =>
                      promotionOptions.includes(item.piece),
                    ).map((item) => (
                      <button
                        key={item.piece}
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                          commitMove(pending.from, pending.to, item.piece)
                        }
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost mt-2 w-full"
                    onClick={() => {
                      setPending(null);
                      setPromotionOptions([]);
                      clearSelection();
                    }}
                  >
                    Отменить
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
        <PlayerBar
          name={bottomColor === "w" ? "Белые" : "Чёрные"}
          detail={!finished && view.turn === bottomColor ? "Ход" : "Ожидание"}
        />
      </div>

      <Card className="p-5">
        <h2 className="display text-2xl">Партия</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
          {statusText(view.outcome, claimedDraw)}
        </p>
        {!finished ? (
          <p className="muted mt-1 text-sm">
            {view.turn === "w" ? "Ход белых" : "Ход чёрных"}
          </p>
        ) : null}
        {message ? (
          <p className="mt-2 text-sm text-[var(--clay)]">{message}</p>
        ) : null}
        {finished && localControls ? (
          <button
            type="button"
            className="btn btn-primary mt-3"
            onClick={() => {
              const pgn = buildPgn({
                whiteName: "Белые",
                blackName: "Чёрные",
                result: view.outcome.kind === "checkmate" ? (view.outcome.winner === "w" ? "1-0" : "0-1") : "1/2-1/2",
                startedAt: new Date(),
                startFen: startFenRef.current,
                moves: view.history.map((move) => move.san),
              });
              sessionStorage.setItem("larpchess_analysis_pgn", pgn);
              router.push("/analysis");
            }}
          >
            Анализировать партию
          </button>
        ) : null}
        <p className="muted mt-3 break-all text-xs leading-5">
          Позиция: {view.fen}
        </p>

        <ol className="mt-4 max-h-64 overflow-auto text-sm">
          {notation.length === 0 ? (
            <li className="muted">Ходов пока нет.</li>
          ) : (
            notation.map((row) => (
              <li
                key={row.number}
                className="grid grid-cols-[2rem_1fr_1fr] gap-2 py-1"
              >
                <span className="muted">{row.number}.</span>
                <span>{row.white}</span>
                <span>{row.black}</span>
              </li>
            ))
          )}
        </ol>

        <div className="mt-5 grid gap-2">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              writeBoardOrientation(
                persistKey,
                orientation === "white" ? "black" : "white",
              )
            }
          >
            Перевернуть доску
          </button>
          {localControls ? (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={claimDraw}
                disabled={
                  !(view.outcome.kind === "threefold" || view.outcome.kind === "fifty") ||
                  Boolean(claimedDraw)
                }
              >
                Потребовать ничью
              </button>
              <button type="button" className="btn btn-primary" onClick={resetGame}>
                Новая партия
              </button>
            </>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

function PlayerBar({ name, detail }: { name: string; detail: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3">
      <p className="font-bold">{name}</p>
      <p className="muted text-sm">{detail}</p>
    </div>
  );
}
