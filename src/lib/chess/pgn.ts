import { Chess } from "chess.js";

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export type HistoryMove = {
  ply: number;
  san: string;
};

function pgnDate(value: Date) {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

function escapeTag(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function buildPgn(input: {
  whiteName: string;
  blackName: string;
  result: string;
  startedAt: Date;
  startFen: string;
  moves: string[];
}) {
  const game = new Chess(input.startFen);
  for (const san of input.moves) {
    const played = game.move(san);
    if (!played) {
      throw new Error(`Нельзя записать ход ${san} в PGN.`);
    }
  }

  const headers = [
    `[Event "Larpchess"]`,
    `[Site "Larpchess"]`,
    `[Date "${pgnDate(input.startedAt)}"]`,
    `[White "${escapeTag(input.whiteName)}"]`,
    `[Black "${escapeTag(input.blackName)}"]`,
    `[Result "${input.result}"]`,
  ];
  if (input.startFen !== START_FEN) {
    headers.push(`[SetUp "1"]`, `[FEN "${input.startFen}"]`);
  }

  const fenParts = input.startFen.split(" ");
  let moveNumber = Number(fenParts[5] ?? "1") || 1;
  let whiteToMove = fenParts[1] !== "b";
  const movetext = game.history().reduce<string[]>((lines, san) => {
    if (whiteToMove) lines.push(`${moveNumber}. ${san}`);
    else if (lines.length === 0) lines.push(`${moveNumber}... ${san}`);
    else lines[lines.length - 1] += ` ${san}`;
    if (!whiteToMove) moveNumber += 1;
    whiteToMove = !whiteToMove;
    return lines;
  }, []);

  return `${headers.join("\n")}\n\n${movetext.join(" ")} ${input.result}\n`;
}

export function replayPosition(startFen: string, moves: string[], ply: number) {
  const game = new Chess(startFen);
  const limit = Math.max(0, Math.min(ply, moves.length));
  for (let index = 0; index < limit; index += 1) {
    const played = game.move(moves[index]!);
    if (!played) throw new Error(`Ход ${moves[index]} нельзя повторить.`);
  }
  return game.fen();
}

export function outcomeForColor(playerColor: "w" | "b", result: string): "win" | "loss" | "draw" {
  if (result === "1/2-1/2") return "draw";
  if (playerColor === "w") return result === "1-0" ? "win" : "loss";
  return result === "0-1" ? "win" : "loss";
}
