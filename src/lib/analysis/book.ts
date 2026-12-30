import { Chess } from "chess.js";
import { openingLines } from "@/lib/bots/openings";

function positionKey(fen: string) {
  return fen.split(" ").slice(0, 4).join(" ");
}

const book = new Map<string, Set<string>>();

for (const line of openingLines) {
  const game = new Chess();
  for (const san of line.moves) {
    const key = positionKey(game.fen());
    const moves = book.get(key) ?? new Set<string>();
    moves.add(san);
    book.set(key, moves);
    if (!game.move(san)) throw new Error(`Некорректная дебютная линия ${line.id}`);
  }
}

export function isBookMove(fen: string, san: string) {
  return book.get(positionKey(fen))?.has(san) ?? false;
}
