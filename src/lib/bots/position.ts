import { Chess } from "chess.js";
import { createGame, getOutcome, isFinished } from "@/lib/chess/rules";

export const START_FEN = createGame().fen();

export function validateStartFen(value: string | null | undefined):
  | { ok: true; fen: string }
  | { ok: false; message: string } {
  const fen = (value ?? "").trim() || START_FEN;
  let game: Chess;
  try {
    game = new Chess(fen);
  } catch {
    return { ok: false, message: "Начальная позиция записана неверно." };
  }
  const kings = game.board().flat().filter((cell) => cell?.type === "k");
  if (kings.length !== 2) {
    return { ok: false, message: "В начальной позиции должны быть оба короля." };
  }
  if (isFinished(getOutcome(game, fen))) {
    return { ok: false, message: "Партия не может начинаться с уже законченной позиции." };
  }
  return { ok: true, fen: game.fen() };
}
