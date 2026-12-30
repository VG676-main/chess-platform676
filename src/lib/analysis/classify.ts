import { Chess, type PieceSymbol } from "chess.js";
import { isBookMove } from "@/lib/analysis/book";
import { explainMove, type ErrorReasonId, type MoveInsight } from "@/lib/analysis/explain";
import { moveAccuracy, scoreFromSideToMove, winPercent, type EngineScore } from "@/lib/analysis/score";

export type MoveClass =
  | "brilliant"
  | "best"
  | "excellent"
  | "good"
  | "book"
  | "inaccuracy"
  | "mistake"
  | "blunder"
  | "missed-win"
  | "missed-opportunity";

export type PositionEval = {
  fen: string;
  depth: number;
  requestedDepth: number;
  preliminary: boolean;
  score: EngineScore;
  lines: Array<{ san: string[]; score: EngineScore; depth: number }>;
};

export type ClassifiedMove = {
  ply: number;
  san: string;
  color: "w" | "b";
  classification: MoveClass;
  playedUci: string;
  bestSan: string;
  bestLine: string[];
  evalBefore: EngineScore;
  evalAfterWhite: EngineScore;
  winBefore: number;
  winAfter: number;
  winDrop: number;
  accuracy: number;
  explanation: string;
  phase: "opening" | "middlegame" | "endgame";
  reasons: ErrorReasonId[];
  insight: MoveInsight;
};

const VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export const classLabels: Record<MoveClass, string> = {
  brilliant: "Brilliant",
  best: "Best",
  excellent: "Excellent",
  good: "Good",
  book: "Book",
  inaccuracy: "Inaccuracy",
  mistake: "Mistake",
  blunder: "Blunder",
  "missed-win": "Missed Win",
  "missed-opportunity": "Missed Opportunity",
};

function materialFor(game: Chess, color: "w" | "b") {
  let total = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (piece?.color === color) total += VALUES[piece.type];
    }
  }
  return total;
}

function phaseOf(fen: string, ply: number): ClassifiedMove["phase"] {
  const game = new Chess(fen);
  let pieces = 0;
  let queens = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece || piece.type === "p" || piece.type === "k") continue;
      pieces += 1;
      if (piece.type === "q") queens += 1;
    }
  }
  if (pieces <= 6 || (queens === 0 && pieces <= 8)) return "endgame";
  if (ply <= 16) return "opening";
  return "middlegame";
}

function hangingPiece(fenAfter: string, mover: "w" | "b") {
  const game = new Chess(fenAfter);
  const enemy = mover === "w" ? "b" : "w";
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece || piece.color !== mover || piece.type === "k" || piece.type === "p") continue;
      const square = piece.square;
      if (game.isAttacked(square, enemy) && !game.isAttacked(square, mover) && VALUES[piece.type] >= 3) {
        return square;
      }
    }
  }
  return null;
}

function sacrificed(startFen: string, san: string, replySan: string | undefined, mover: "w" | "b") {
  const game = new Chess(startFen);
  const before = materialFor(game, mover);
  const played = game.move(san);
  if (!played || played.captured) return false;
  if (replySan) {
    try {
      game.move(replySan);
    } catch {
      return false;
    }
  }
  return materialFor(game, mover) <= before - 2;
}

function whiteScoreAfter(after: PositionEval): EngineScore {
  const terminal = new Chess(after.fen);
  if (terminal.isCheckmate()) return { cp: null, mate: terminal.turn() === "w" ? -1 : 1 };
  if (terminal.isDraw() || terminal.isStalemate()) return { cp: 0, mate: null };
  const whiteToMove = terminal.turn() === "w";
  return {
    cp: after.score.cp == null ? null : whiteToMove ? after.score.cp : -after.score.cp,
    mate: after.score.mate == null ? null : whiteToMove ? after.score.mate : -after.score.mate,
  };
}

function moverScore(score: EngineScore, mover: "w" | "b", whitePerspective: boolean): EngineScore {
  if (!whitePerspective) return score;
  if (mover === "w") return score;
  return { cp: score.cp == null ? null : -score.cp, mate: score.mate == null ? null : -score.mate };
}

export function classifyMove(input: {
  ply: number;
  san: string;
  before: PositionEval;
  after: PositionEval;
}): ClassifiedMove {
  const game = new Chess(input.before.fen);
  const mover = game.turn();
  const played = game.move(input.san);
  if (!played) throw new Error(`Ход ${input.san} нельзя оценить.`);
  const legalCount = new Chess(input.before.fen).moves().length;
  const bestSan = input.before.lines[0]?.san[0] ?? input.san;
  const bestLine = input.before.lines[0]?.san ?? [bestSan];
  const beforeMover = input.before.score;
  const afterWhite = whiteScoreAfter(input.after);
  const afterMover = moverScore(afterWhite, mover, true);
  const winBefore = winPercent(beforeMover);
  const winAfter = winPercent(afterMover);
  const winDrop = Math.max(0, winBefore - winAfter);
  const cpBefore = scoreFromSideToMove(beforeMover);
  const cpAfter = scoreFromSideToMove(afterMover);
  const cpLoss = cpBefore - cpAfter;
  const playedBest = played.san === bestSan || cpLoss <= 10;
  const book = isBookMove(input.before.fen, played.san) && cpLoss <= 30 && winDrop < 4;
  const reply = input.after.lines[0]?.san[0];
  const brilliant =
    !book &&
    legalCount > 1 &&
    playedBest &&
    winAfter + 1 >= winBefore &&
    sacrificed(input.before.fen, played.san, reply, mover) &&
    cpAfter >= -30;
  const hadWin = beforeMover.mate != null && beforeMover.mate > 0 ? true : winBefore >= 78 || cpBefore >= 250;
  const lostWin =
    hadWin &&
    !(afterMover.mate != null && afterMover.mate > 0) &&
    (winAfter < 58 || cpAfter < 120 || (afterMover.mate != null && afterMover.mate < 0));
  const bestGain = winPercent(input.before.lines[0]?.score ?? beforeMover) - winAfter;
  const missedChance = !lostWin && !playedBest && bestGain >= 12 && cpLoss >= 80;

  let classification: MoveClass;
  if (book) classification = "book";
  else if (lostWin && !playedBest) classification = "missed-win";
  else if (brilliant) classification = "brilliant";
  else if (playedBest) classification = "best";
  else if (missedChance && winDrop < 20) classification = "missed-opportunity";
  else if (winDrop < 3 && cpLoss <= 25) classification = "excellent";
  else if (winDrop < 6 && cpLoss <= 55) classification = "good";
  else if (winDrop < 12 && cpLoss <= 110) classification = "inaccuracy";
  else if (winDrop < 20 && cpLoss <= 220) classification = "mistake";
  else classification = "blunder";

  const side = mover === "w" ? "Белые" : "Чёрные";
  const hang = hangingPiece(game.fen(), mover);
  const parts = [
    `${side} сыграли ${played.san}.`,
    played.san === bestSan
      ? "Этот ход совпал с выбором движка."
      : `Движок рекомендует ${bestSan}.`,
    `Шансы стороны, которая ходила, изменились с ${winBefore.toFixed(1)}% до ${winAfter.toFixed(1)}%.`,
  ];
  if (new Chess(input.after.fen).isCheckmate()) parts.push("Этот ход поставил мат.");
  else if (afterMover.mate != null && afterMover.mate > 0) {
    parts.push(`После хода сторона, которая ходила, ставит мат через ${afterMover.mate}.`);
  } else if (beforeMover.mate != null && beforeMover.mate > 0 && (afterMover.mate == null || afterMover.mate <= 0)) {
    parts.push("До хода был мат, и это продолжение его упустило.");
  }
  if (bestLine.length > 1) parts.push(`Рекомендуемый вариант: ${bestLine.slice(0, 6).join(" ")}.`);
  if (hang && classification !== "best" && classification !== "brilliant" && classification !== "book") {
    parts.push(`После хода фигура на ${hang} атакована и не защищена.`);
  }
  if (input.before.preliminary || input.after.preliminary) {
    parts.push("Оценка предварительная: движок не дошёл до запрошенной глубины.");
  }

  const insight = explainMove({
    fenBefore: input.before.fen,
    san: played.san,
    bestSan,
    bestLine,
    replySan: reply ?? null,
    replyLine: input.after.lines[0]?.san ?? [],
    classification,
    winDrop,
    beforeScore: beforeMover,
    afterMoverScore: afterMover,
    phase: phaseOf(input.before.fen, input.ply),
  });
  if (insight.reasons.length > 0) parts.push(insight.why);

  return {
    ply: input.ply,
    san: played.san,
    color: mover,
    classification,
    playedUci: `${played.from}${played.to}${played.promotion ?? ""}`,
    bestSan,
    bestLine,
    evalBefore: beforeMover,
    evalAfterWhite: afterWhite,
    winBefore,
    winAfter,
    winDrop,
    accuracy: moveAccuracy(winDrop),
    explanation: parts.join(" "),
    phase: phaseOf(input.before.fen, input.ply),
    reasons: insight.reasons,
    insight,
  };
}

export type PlayerReport = {
  accuracy: number;
  best: number;
  good: number;
  inaccuracy: number;
  mistake: number;
  blunder: number;
  brilliant: number;
};

export type GameReport = {
  moves: ClassifiedMove[];
  white: PlayerReport;
  black: PlayerReport;
  bestMove: ClassifiedMove | null;
  worstMove: ClassifiedMove | null;
  turningPoint: ClassifiedMove | null;
  critical: ClassifiedMove[];
  combination: ClassifiedMove | null;
  tactic: ClassifiedMove | null;
  summary: string;
  evaluations?: PositionEval[];
};

function playerReport(moves: ClassifiedMove[]): PlayerReport {
  const accuracy = moves.length === 0 ? 0 : moves.reduce((sum, move) => sum + move.accuracy, 0) / moves.length;
  return {
    accuracy,
    best: moves.filter((move) => move.classification === "best" || move.classification === "brilliant").length,
    good: moves.filter((move) => ["excellent", "good", "book"].includes(move.classification)).length,
    inaccuracy: moves.filter((move) => move.classification === "inaccuracy").length,
    mistake: moves.filter((move) => move.classification === "mistake" || move.classification === "missed-opportunity").length,
    blunder: moves.filter((move) => move.classification === "blunder" || move.classification === "missed-win").length,
    brilliant: moves.filter((move) => move.classification === "brilliant").length,
  };
}

export function buildGameReport(moves: ClassifiedMove[]): GameReport {
  const whiteMoves = moves.filter((move) => move.color === "w");
  const blackMoves = moves.filter((move) => move.color === "b");
  const ranked = [...moves].sort((a, b) => b.winDrop - a.winDrop);
  const worstMove = ranked[0] && ranked[0].winDrop >= 8 ? ranked[0] : null;
  const gains = [...moves].sort((a, b) => {
    const gain = (b.winAfter - b.winBefore) - (a.winAfter - a.winBefore);
    if (gain !== 0) return gain;
    return Number(b.san.includes("#")) - Number(a.san.includes("#"));
  });
  const bestMove =
    gains.find((move) => move.san.includes("#") && (move.classification === "best" || move.classification === "brilliant")) ??
    gains.find((move) => move.classification === "brilliant" || move.classification === "best") ??
    gains[0] ??
    null;
  const turningPoint =
    moves.find((move, index) => {
      const previous = moves[index - 1];
      if (!previous) return false;
      const beforeWhite = previous.color === "w" ? previous.winAfter : 100 - previous.winAfter;
      const afterWhite = move.color === "w" ? move.winAfter : 100 - move.winAfter;
      return (beforeWhite - 50) * (afterWhite - 50) < 0 && Math.abs(afterWhite - beforeWhite) >= 12;
    }) ?? worstMove;
  const critical = moves.filter((move) => move.classification === "blunder" || move.classification === "missed-win");
  const combination =
    moves.find(
      (move) =>
        (move.classification === "brilliant" || move.classification === "best") &&
        move.bestLine.some((san) => san.includes("x") || san.includes("+") || san.includes("#")) &&
        move.winAfter - move.winBefore >= 4,
    ) ?? null;
  const tactic =
    moves.find(
      (move) =>
        move.san === move.bestSan &&
        (move.san.includes("x") || move.san.includes("+") || move.san.includes("#")) &&
        move.winAfter >= move.winBefore,
    ) ?? null;
  const white = playerReport(whiteMoves);
  const black = playerReport(blackMoves);
  const summary = [
    `Точность белых ${white.accuracy.toFixed(1)}%, чёрных ${black.accuracy.toFixed(1)}%.`,
    worstMove
      ? `Самый резкий спад случился на ходе ${worstMove.san}: шансы снизились на ${worstMove.winDrop.toFixed(1)} пункта.`
      : "Крупного спада оценки в партии не видно.",
    turningPoint ? `Переломный момент: ${turningPoint.san}. ${turningPoint.explanation}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return { moves, white, black, bestMove, worstMove, turningPoint, critical, combination, tactic, summary };
}
