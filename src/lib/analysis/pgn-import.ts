import { Chess } from "chess.js";
import { START_FEN } from "@/lib/chess/pgn";

export type ImportedGame = {
  startFen: string;
  moves: string[];
  whiteName: string;
  blackName: string;
  result: string;
};

export function importPgn(pgn: string): ImportedGame {
  const game = new Chess();
  try {
    game.loadPgn(pgn);
  } catch {
    throw new Error("PGN записан неверно или содержит невозможный ход.");
  }
  const history = game.history();
  if (history.length === 0) throw new Error("В PGN нет ходов.");
  if (history.length > 300) throw new Error("Партия длиннее 300 полуходов, такой разбор недоступен.");
  const headers = game.getHeaders();
  const startFen = headers.FEN || START_FEN;
  const replay = new Chess(startFen);
  for (const san of history) {
    if (!replay.move(san)) throw new Error(`Ход ${san} нельзя повторить.`);
  }
  return {
    startFen,
    moves: history,
    whiteName: headers.White || "Белые",
    blackName: headers.Black || "Чёрные",
    result: headers.Result || "*",
  };
}

export function positionsFor(startFen: string, moves: string[]) {
  const game = new Chess(startFen);
  const positions = [game.fen()];
  for (const san of moves) {
    if (!game.move(san)) throw new Error(`Ход ${san} нельзя повторить.`);
    positions.push(game.fen());
  }
  return positions;
}
