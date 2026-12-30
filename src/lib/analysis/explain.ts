import { Chess, type Color, type PieceSymbol, type Square } from "chess.js";
import type { EngineScore } from "@/lib/analysis/score";

export type ErrorReasonId =
  | "missed-threat"
  | "missed-check"
  | "missed-capture"
  | "undefended-piece"
  | "allowed-fork"
  | "allowed-pin"
  | "missed-mate"
  | "bad-exchange"
  | "king-safety"
  | "poor-calculation"
  | "wrong-plan"
  | "pawn-structure"
  | "rushed-attack"
  | "missed-combination";

export const reasonLabels: Record<ErrorReasonId, string> = {
  "missed-threat": "Не заметил угрозу",
  "missed-check": "Не заметил шах",
  "missed-capture": "Не заметил взятие",
  "undefended-piece": "Оставил фигуру без защиты",
  "allowed-fork": "Допустил вилку",
  "allowed-pin": "Допустил связку",
  "missed-mate": "Не заметил матовую угрозу",
  "bad-exchange": "Неправильно оценил размен",
  "king-safety": "Нарушил безопасность короля",
  "poor-calculation": "Плохо рассчитал вариант",
  "wrong-plan": "Неправильно выбрал план",
  "pawn-structure": "Допустил слабость пешечной структуры",
  "rushed-attack": "Поторопился с атакой",
  "missed-combination": "Упустил выигрышную комбинацию",
};

export type MoveInsight = {
  reasons: ErrorReasonId[];
  reasonLabels: string[];
  replySan: string | null;
  highlights: Square[];
  arrows: Array<{ from: Square; to: Square; kind: "played" | "best" | "reply" }>;
  why: string;
  opponentReply: string;
  better: string;
  principle: string;
  prevention: string;
};

const VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function other(color: Color): Color {
  return color === "w" ? "b" : "w";
}

function findKing(game: Chess, color: Color): Square | null {
  for (const row of game.board()) {
    for (const piece of row) {
      if (piece?.type === "k" && piece.color === color) return piece.square;
    }
  }
  return null;
}

function playSan(fen: string, san: string) {
  const game = new Chess(fen);
  try {
    return game.move(san);
  } catch {
    return null;
  }
}

function hangingSquares(fen: string, owner: Color): Square[] {
  const game = new Chess(fen);
  const enemy = other(owner);
  const squares: Square[] = [];
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece || piece.color !== owner || piece.type === "k") continue;
      if (game.isAttacked(piece.square, enemy) && !game.isAttacked(piece.square, owner) && VALUES[piece.type] >= 3) {
        squares.push(piece.square);
      }
    }
  }
  return squares;
}

function attackedTargets(fen: string, from: Square, owner: Color): Square[] {
  const game = new Chess(fen);
  const piece = game.get(from);
  if (!piece) return [];
  const targets: Square[] = [];
  for (const row of game.board()) {
    for (const target of row) {
      if (!target || target.color !== owner) continue;
      if (game.attackers(target.square, piece.color).includes(from) && (target.type === "k" || VALUES[target.type] >= 3)) {
        targets.push(target.square);
      }
    }
  }
  return targets;
}

function pinnedSquares(fen: string, owner: Color): Square[] {
  const game = new Chess(fen);
  const king = findKing(game, owner);
  if (!king) return [];
  const enemy = other(owner);
  const pinned: Square[] = [];
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece || piece.color !== owner || piece.type === "k") continue;
      const clone = new Chess(fen);
      clone.remove(piece.square);
      if (!game.isAttacked(king, enemy) && clone.isAttacked(king, enemy) && game.isAttacked(piece.square, enemy)) {
        pinned.push(piece.square);
      }
    }
  }
  return pinned;
}

function pawnFaults(fen: string, color: Color) {
  const game = new Chess(fen);
  const files = new Map<string, number>();
  const squares: Square[] = [];
  for (const row of game.board()) {
    for (const piece of row) {
      if (piece?.type === "p" && piece.color === color) {
        squares.push(piece.square);
        files.set(piece.square[0]!, (files.get(piece.square[0]!) ?? 0) + 1);
      }
    }
  }
  let doubled = 0;
  let isolated = 0;
  for (const count of files.values()) if (count > 1) doubled += count - 1;
  for (const square of squares) {
    const file = square.charCodeAt(0);
    const neighbors = [file - 1, file + 1].filter((code) => code >= 97 && code <= 104).map((code) => String.fromCharCode(code));
    if (!squares.some((item) => neighbors.includes(item[0]!))) isolated += 1;
  }
  return { doubled, isolated };
}

function developedMinors(fen: string, color: Color) {
  const game = new Chess(fen);
  const home = color === "w" ? ["b1", "g1", "c1", "f1"] : ["b8", "g8", "c8", "f8"];
  let developed = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece || piece.color !== color || (piece.type !== "n" && piece.type !== "b")) continue;
      if (!home.includes(piece.square)) developed += 1;
    }
  }
  return developed;
}

function material(fen: string, color: Color) {
  const game = new Chess(fen);
  let total = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (piece?.color === color) total += VALUES[piece.type];
    }
  }
  return total;
}

function principleFor(reason: ErrorReasonId | undefined, good: boolean) {
  if (good) return "Ход сохраняет оценку и не отдаёт сопернику конкретной угрозы.";
  switch (reason) {
    case "missed-mate":
      return "Сначала проверяют шахи, взятия и матовые угрозы.";
    case "missed-check":
      return "Шах часто сильнее спокойного развивающего хода.";
    case "missed-capture":
      return "Незащищённую или более ценную фигуру нужно замечать до тихого хода.";
    case "undefended-piece":
      return "Фигура без защиты становится целью следующего хода соперника.";
    case "allowed-fork":
      return "Король и фигуры не должны попадать под удар одной фигуры.";
    case "allowed-pin":
      return "Связанная фигура хуже защищает позицию и сама становится слабой.";
    case "king-safety":
      return "Безопасность короля важнее ранней активности.";
    case "bad-exchange":
      return "Размен оценивают по итоговой позиции, а не только по снятой фигуре.";
    case "pawn-structure":
      return "Сдвоенные и изолированные пешки остаются слабостью надолго.";
    case "rushed-attack":
      return "Атаку начинают после развития фигур и безопасности короля.";
    case "missed-combination":
      return "Выигрывающую комбинацию ищут среди шахов, взятий и угроз.";
    case "poor-calculation":
      return "Вариант считают до спокойной позиции, а не только до первого хода.";
    case "missed-threat":
      return "Перед своим ходом проверяют, чем грозит соперник.";
    default:
      return "План выбирают по конкретной позиции, а не по привычному ходу.";
  }
}

function preventionFor(reason: ErrorReasonId | undefined, good: boolean) {
  if (good) return "Перед ходом всё равно полезно проверить шахи и взятия соперника.";
  switch (reason) {
    case "missed-mate":
      return "Если у соперника есть ферзь или ладья рядом с королём, сначала ищите защиту от мата.";
    case "missed-check":
      return "Перед тихим ходом просмотрите все свои шахи.";
    case "missed-capture":
      return "Отметьте фигуры соперника, которые стоят без защиты или защищены слабее атакующей фигуры.";
    case "undefended-piece":
      return "После хода проверьте, какие ваши фигуры атакованы и ничем не защищены.";
    case "allowed-fork":
      return "Не ставьте короля и тяжёлые фигуры на поля, куда может прыгнуть конь или ударить ферзь.";
    case "allowed-pin":
      return "Не оставляйте фигуру на одной линии с королём, если за ней может встать слон, ладья или ферзь.";
    case "king-safety":
      return "Уводите короля из центра и не открывайте линии к нему без необходимости.";
    case "bad-exchange":
      return "Перед разменом посчитайте, чем соперник ответит и кто останется с лучшей фигурой.";
    case "pawn-structure":
      return "Не создавайте изолированную или сдвоенную пешку без ясной компенсации.";
    case "rushed-attack":
      return "Сначала выведите лёгкие фигуры и уберите короля, затем начинайте атаку.";
    case "missed-combination":
      return "Если позиция острая, посчитайте форсированный вариант до конца.";
    case "poor-calculation":
      return "Разберите ответ соперника и свой следующий ход, прежде чем менять позицию.";
    case "missed-threat":
      return "Спросите себя, какой ход соперник сделал бы, если бы очередь была его.";
    default:
      return "Сравните свой план с рекомендацией движка и найдите, где позиция ухудшилась.";
  }
}

export function explainMove(input: {
  fenBefore: string;
  san: string;
  bestSan: string;
  bestLine: string[];
  replySan: string | null;
  replyLine: string[];
  classification: string;
  winDrop: number;
  beforeScore: EngineScore;
  afterMoverScore: EngineScore;
  phase: "opening" | "middlegame" | "endgame";
}): MoveInsight {
  const before = new Chess(input.fenBefore);
  const mover = before.turn();
  const played = playSan(input.fenBefore, input.san);
  const afterFen = (() => {
    const game = new Chess(input.fenBefore);
    if (!playSan(input.fenBefore, input.san)) throw new Error(`Ход ${input.san} нельзя объяснить.`);
    game.move(input.san);
    return game.fen();
  })();
  const bestMove = playSan(input.fenBefore, input.bestSan);
  const replyMove = input.replySan ? playSan(afterFen, input.replySan) : null;
  const afterReplyFen = (() => {
    if (!input.replySan) return null;
    const game = new Chess(afterFen);
    try {
      game.move(input.replySan);
      return game.fen();
    } catch {
      return null;
    }
  })();

  const bad = ["inaccuracy", "mistake", "blunder", "missed-win", "missed-opportunity"].includes(input.classification);
  const reasons: ErrorReasonId[] = [];
  const highlights = new Set<Square>();
  if (played) {
    highlights.add(played.from);
    highlights.add(played.to);
  }

  const hungBefore = hangingSquares(input.fenBefore, mover);
  const hungAfter = hangingSquares(afterFen, mover);
  const threatened = hungBefore.filter((square) => square !== played?.from);
  if (bad && threatened.length > 0 && hungAfter.some((square) => threatened.includes(square))) {
    reasons.push("missed-threat");
    for (const square of hungAfter) highlights.add(square);
  }
  if (bad && bestMove && (input.bestSan.includes("+") || input.bestSan.includes("#")) && played && !played.san.includes("+") && !played.san.includes("#")) {
    reasons.push("missed-check");
  }
  if (bad && bestMove?.captured && played && !played.captured && input.winDrop >= 6) {
    reasons.push("missed-capture");
    highlights.add(bestMove.to);
  }
  if (bad && hungAfter.length > 0) {
    reasons.push("undefended-piece");
    for (const square of hungAfter) highlights.add(square);
  }
  if (bad && replyMove && afterReplyFen) {
    const targets = attackedTargets(afterReplyFen, replyMove.to, mover);
    const fork = targets.length >= 2 && !replyMove.san.includes("#");
    if (fork) {
      reasons.push("allowed-fork");
      highlights.add(replyMove.to);
      for (const square of targets) highlights.add(square);
    }
    const pinned = pinnedSquares(afterReplyFen, mover);
    if (pinned.length > 0) {
      reasons.push("allowed-pin");
      for (const square of pinned) highlights.add(square);
    }
  }
  const opponentMates = input.afterMoverScore.mate != null && input.afterMoverScore.mate < 0;
  const missedOwnMate = input.beforeScore.mate != null && input.beforeScore.mate > 0 && !(input.afterMoverScore.mate != null && input.afterMoverScore.mate > 0);
  if (bad && (opponentMates || missedOwnMate)) reasons.push("missed-mate");

  if (bad && played?.captured && afterReplyFen && material(afterReplyFen, mover) <= material(input.fenBefore, mover) - 2) {
    reasons.push("bad-exchange");
  }

  const king = findKing(new Chess(afterFen), mover);
  const afterGame = new Chess(afterFen);
  const replyChecks = Boolean(replyMove && (replyMove.san.includes("+") || replyMove.san.includes("#")));
  if (bad && king && (afterGame.isAttacked(king, other(mover)) || replyChecks) && input.winDrop >= 8) {
    reasons.push("king-safety");
    highlights.add(king);
  }

  const beforePawns = pawnFaults(input.fenBefore, mover);
  const afterPawns = pawnFaults(afterFen, mover);
  if (bad && (afterPawns.isolated > beforePawns.isolated || afterPawns.doubled > beforePawns.doubled) && input.winDrop >= 6) {
    reasons.push("pawn-structure");
  }

  if (
    bad &&
    input.phase === "opening" &&
    played &&
    (played.piece === "q" || played.san.includes("+")) &&
    developedMinors(input.fenBefore, mover) < 2 &&
    input.winDrop >= 6
  ) {
    reasons.push("rushed-attack");
  }

  const forcingBest = input.bestLine.slice(0, 4).some((san) => san.includes("x") || san.includes("+") || san.includes("#"));
  if (bad && forcingBest && input.san !== input.bestSan && input.winDrop >= 12) {
    reasons.push("missed-combination");
  }

  if (bad && input.replyLine.length >= 3 && input.replyLine.some((san) => san.includes("x") || san.includes("+") || san.includes("#")) && input.winDrop >= 12) {
    reasons.push("poor-calculation");
  }

  if (bad && reasons.length === 0 && input.phase !== "opening") reasons.push("wrong-plan");

  const unique = [...new Set(reasons)];
  const side = mover === "w" ? "белых" : "чёрных";
  const why = bad
    ? unique.length > 0
      ? `Ход ухудшил позицию ${side}. На это указывают такие признаки: ${unique.map((reason) => reasonLabels[reason].toLowerCase()).join(", ")}.`
      : `Ход ухудшил позицию ${side}: шансы снизились на ${input.winDrop.toFixed(1)} пункта.`
    : `Ход не ухудшил позицию заметно. Шансы изменились без крупного спада.`;
  const opponentReply = replyMove
    ? `Сильный ответ соперника: ${replyMove.san}${input.replyLine.length > 1 ? `. Вариант: ${input.replyLine.slice(0, 6).join(" ")}` : ""}.`
    : "После этого хода партия уже закончилась, ответа соперника нет.";
  const better =
    input.san === input.bestSan
      ? `Лучшим продолжением движок считает ${input.bestSan}.`
      : `Лучше было ${input.bestSan}${input.bestLine.length > 1 ? `: ${input.bestLine.slice(0, 6).join(" ")}` : ""}.`;

  const arrows: MoveInsight["arrows"] = [];
  if (played) arrows.push({ from: played.from, to: played.to, kind: "played" });
  if (bestMove) arrows.push({ from: bestMove.from, to: bestMove.to, kind: "best" });
  if (replyMove) arrows.push({ from: replyMove.from, to: replyMove.to, kind: "reply" });

  return {
    reasons: unique,
    reasonLabels: unique.map((reason) => reasonLabels[reason]),
    replySan: replyMove?.san ?? null,
    highlights: [...highlights],
    arrows,
    why,
    opponentReply,
    better,
    principle: principleFor(unique[0], !bad),
    prevention: preventionFor(unique[0], !bad),
  };
}
