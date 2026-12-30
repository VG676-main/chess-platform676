import { Chess, type Color, type PieceSymbol, type Square } from "chess.js";

export type PromotionPiece = "q" | "r" | "b" | "n";

export type GameOutcome =
  | { kind: "playing" }
  | { kind: "check"; turn: Color }
  | { kind: "checkmate"; winner: Color }
  | { kind: "stalemate" }
  | { kind: "insufficient" }
  | { kind: "fifty"; claimable: true }
  | { kind: "seventy-five" }
  | { kind: "threefold"; claimable: true }
  | { kind: "fivefold" };

export type MoveAttempt =
  | { ok: true; san: string; promotionRequired: false }
  | { ok: false; reason: "illegal" | "promotion-required" | "game-over" };

export function createGame(fen?: string): Chess {
  return fen ? new Chess(fen) : new Chess();
}

export function halfmoveClock(game: Chess): number {
  return Number(game.fen().split(" ")[4] ?? "0");
}

export function positionRepetitions(game: Chess, startFen?: string): number {
  const replay = startFen ? new Chess(startFen) : new Chess();
  const target = game.hash();
  let count = replay.hash() === target ? 1 : 0;

  for (const san of game.history()) {
    replay.move(san);
    if (replay.hash() === target) {
      count += 1;
    }
  }

  return count;
}

export function legalTargets(game: Chess, square: Square): Square[] {
  return [
    ...new Set(
      game.moves({ square, verbose: true }).map((move) => move.to),
    ),
  ];
}

export function promotionChoices(
  game: Chess,
  from: Square,
  to: Square,
): PromotionPiece[] {
  const choices = game
    .moves({ square: from, verbose: true })
    .filter((move) => move.to === to && move.promotion)
    .map((move) => move.promotion as PromotionPiece);
  return [...new Set(choices)];
}

export function getOutcome(game: Chess, startFen?: string): GameOutcome {
  if (game.isCheckmate()) {
    return { kind: "checkmate", winner: game.turn() === "w" ? "b" : "w" };
  }
  if (game.isStalemate()) {
    return { kind: "stalemate" };
  }
  if (game.isInsufficientMaterial()) {
    return { kind: "insufficient" };
  }

  const repetitions = positionRepetitions(game, startFen);
  if (repetitions >= 5) {
    return { kind: "fivefold" };
  }

  const halfmoves = halfmoveClock(game);
  if (halfmoves >= 150) {
    return { kind: "seventy-five" };
  }
  if (repetitions >= 3) {
    return { kind: "threefold", claimable: true };
  }
  if (halfmoves >= 100) {
    return { kind: "fifty", claimable: true };
  }
  if (game.isCheck()) {
    return { kind: "check", turn: game.turn() };
  }
  return { kind: "playing" };
}

export function isFinished(outcome: GameOutcome): boolean {
  return (
    outcome.kind === "checkmate" ||
    outcome.kind === "stalemate" ||
    outcome.kind === "insufficient" ||
    outcome.kind === "seventy-five" ||
    outcome.kind === "fivefold"
  );
}

export function tryMove(
  game: Chess,
  from: Square,
  to: Square,
  promotion?: PromotionPiece,
  startFen?: string,
): MoveAttempt {
  if (isFinished(getOutcome(game, startFen))) {
    return { ok: false, reason: "game-over" };
  }

  const candidates = game
    .moves({ square: from, verbose: true })
    .filter((move) => move.to === to);

  if (candidates.length === 0) {
    return { ok: false, reason: "illegal" };
  }

  const needsPromotion = candidates.some((move) => Boolean(move.promotion));
  if (needsPromotion && !promotion) {
    return { ok: false, reason: "promotion-required" };
  }

  const chosen = needsPromotion
    ? candidates.find((move) => move.promotion === promotion)
    : candidates[0];

  if (!chosen) {
    return { ok: false, reason: "illegal" };
  }

  try {
    const played = game.move({
      from,
      to,
      promotion: chosen.promotion,
    });
    return { ok: true, san: played.san, promotionRequired: false };
  } catch {
    return { ok: false, reason: "illegal" };
  }
}

export function kingSquare(game: Chess, color: Color): Square | null {
  const found = game.findPiece({ type: "k", color });
  return found[0] ?? null;
}

export function pieceGlyph(type: PieceSymbol, color: Color): string {
  const glyphs: Record<Color, Record<PieceSymbol, string>> = {
    w: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
    b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
  };
  return glyphs[color][type];
}

export function outcomeLabel(outcome: GameOutcome): string {
  switch (outcome.kind) {
    case "playing":
      return "Партия продолжается";
    case "check":
      return outcome.turn === "w" ? "Шах белому королю" : "Шах чёрному королю";
    case "checkmate":
      return outcome.winner === "w" ? "Мат. Победили белые" : "Мат. Победили чёрные";
    case "stalemate":
      return "Пат. Ничья";
    case "insufficient":
      return "Ничья: недостаточно материала для мата";
    case "fifty":
      return "Можно потребовать ничью по правилу 50 ходов";
    case "seventy-five":
      return "Ничья по правилу 75 ходов";
    case "threefold":
      return "Можно потребовать ничью из-за троекратного повторения";
    case "fivefold":
      return "Ничья: позиция повторилась пять раз";
  }
}
