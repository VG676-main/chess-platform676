import { Chess } from "chess.js";
import { sideToMove, type Puzzle } from "@/lib/puzzles/types";
import type { EngineScore } from "@/lib/analysis/score";

export type PlayedMove = {
  from: string;
  to: string;
  promotion?: string;
};

export function replay(fen: string, sans: string[]) {
  const game = new Chess(fen);
  for (const san of sans) {
    const played = game.move(san);
    if (!played) throw new Error("Ход не записан.");
  }
  return game;
}

export function playUserMove(fen: string, sans: string[], move: PlayedMove) {
  const game = replay(fen, sans);
  try {
    const played = game.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion || undefined,
    });
    if (!played) return null;
    return { game, san: played.san };
  } catch {
    return null;
  }
}

export function solverScore(score: EngineScore, fen: string, solver: "w" | "b") {
  const turn = sideToMove(fen);
  if (score.mate != null) {
    const mate = turn === "w" ? score.mate : -score.mate;
    const white = mate > 0 ? 10000 - mate : mate < 0 ? -10000 - mate : 0;
    return solver === "w" ? white : -white;
  }
  const cp = score.cp ?? 0;
  const white = turn === "w" ? cp : -cp;
  return solver === "w" ? white : -white;
}

export function opponentHasMateInOne(game: Chess) {
  return game.moves().some((san) => {
    const copy = new Chess(game.fen());
    copy.move(san);
    return copy.isCheckmate();
  });
}

export function nextSolutionMove(puzzle: Puzzle, playedCount: number) {
  return puzzle.solution[playedCount] ?? null;
}

export function lineComplete(puzzle: Puzzle, playedSans: string[]) {
  return playedSans.length >= puzzle.solution.length && puzzle.solution.every((san, index) => playedSans[index] === san);
}

export function goalReached(puzzle: Puzzle, game: Chess) {
  if (puzzle.goal === "mate") return game.isCheckmate();
  if (puzzle.goal === "defend") return !opponentHasMateInOne(game) && game.turn() !== sideToMove(puzzle.fen);
  if (puzzle.goal === "draw" || puzzle.goal === "material") {
    return false;
  }
  return false;
}

export function acceptsEngineGoal(puzzle: Puzzle, fenAfterMove: string, score: EngineScore, playedSans: string[]) {
  const solver = sideToMove(puzzle.fen);
  const value = solverScore(score, fenAfterMove, solver);
  if (puzzle.goal === "mate") {
    const game = new Chess(fenAfterMove);
    if (game.isCheckmate()) return true;
    if (score.mate == null) return false;
    const solverToMove = sideToMove(fenAfterMove) === solver;
    const mateForSolver = solverToMove ? score.mate : -score.mate;
    if (mateForSolver <= 0) return false;
    const remaining = Math.max(1, (puzzle.mateIn ?? mateForSolver) - Math.ceil(playedSans.length / 2));
    return mateForSolver <= remaining;
  }
  if (puzzle.goal === "material") return value >= 200 || (score.mate != null && value > 0);
  if (puzzle.goal === "draw") return value >= -80 && value <= 80;
  if (puzzle.goal === "defend") {
    const game = new Chess(fenAfterMove);
    return !opponentHasMateInOne(game) && value >= -250;
  }
  return false;
}
