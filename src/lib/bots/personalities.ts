import { Chess, type Color, type Square } from "chess.js";

export const archetypeIds = [
  "aggressor",
  "defender",
  "tactician",
  "strategist",
  "counter",
  "opening-specialist",
  "trap-lover",
  "endgame-master",
  "universal",
  "risky",
  "positional",
  "romantic",
  "practical",
  "unpredictable",
  "patient",
] as const;

export type ArchetypeId = (typeof archetypeIds)[number];

export type Archetype = {
  id: ArchetypeId;
  title: string;
  summary: string;
  aggression: number;
  risk: number;
  tradeBias: number;
  attackBias: number;
  simplifyBias: number;
  openingDepth: number;
  endgameCare: number;
  thinkFactor: number;
};

export const archetypes: Record<ArchetypeId, Archetype> = {
  aggressor: { id: "aggressor", title: "Агрессор", summary: "Ищет атаку на короля, открытые линии и жертвы ради инициативы.", aggression: 92, risk: 78, tradeBias: -20, attackBias: 90, simplifyBias: -30, openingDepth: 6, endgameCare: 45, thinkFactor: 0.85 },
  defender: { id: "defender", title: "Защитник", summary: "Строит надёжную оборону и избегает лишнего риска.", aggression: 22, risk: 18, tradeBias: 25, attackBias: 15, simplifyBias: 35, openingDepth: 7, endgameCare: 70, thinkFactor: 1.05 },
  tactician: { id: "tactician", title: "Тактик", summary: "Ищет вилки, связки, двойные удары и короткие комбинации.", aggression: 70, risk: 55, tradeBias: 5, attackBias: 60, simplifyBias: 0, openingDepth: 6, endgameCare: 55, thinkFactor: 1 },
  strategist: { id: "strategist", title: "Стратег", summary: "Улучшает фигуры, борется за центр и готовит план без спешки.", aggression: 40, risk: 30, tradeBias: 0, attackBias: 35, simplifyBias: -10, openingDepth: 8, endgameCare: 65, thinkFactor: 1.15 },
  counter: { id: "counter", title: "Контратакующий", summary: "Позволяет сопернику раскрыться и отвечает ударом по слабостям.", aggression: 58, risk: 48, tradeBias: -5, attackBias: 50, simplifyBias: -5, openingDepth: 7, endgameCare: 60, thinkFactor: 1.05 },
  "opening-specialist": { id: "opening-specialist", title: "Дебютный специалист", summary: "Долго держится известных продолжений и уверенно выходит из дебюта.", aggression: 45, risk: 35, tradeBias: 5, attackBias: 40, simplifyBias: 0, openingDepth: 12, endgameCare: 50, thinkFactor: 0.9 },
  "trap-lover": { id: "trap-lover", title: "Любитель ловушек", summary: "Ставит скрытые угрозы и провоцирует неосторожный ответ.", aggression: 74, risk: 70, tradeBias: -15, attackBias: 65, simplifyBias: -20, openingDepth: 8, endgameCare: 40, thinkFactor: 0.95 },
  "endgame-master": { id: "endgame-master", title: "Эндшпильный мастер", summary: "Охотно переходит в окончание и точнее ведёт короля и пешки.", aggression: 35, risk: 28, tradeBias: 40, attackBias: 25, simplifyBias: 55, openingDepth: 6, endgameCare: 95, thinkFactor: 1.1 },
  universal: { id: "universal", title: "Универсал", summary: "Подстраивается под позицию и не держится одного плана.", aggression: 50, risk: 40, tradeBias: 0, attackBias: 45, simplifyBias: 0, openingDepth: 8, endgameCare: 70, thinkFactor: 1 },
  risky: { id: "risky", title: "Рискованный игрок", summary: "Выбирает осложнения и нестандартные, но законные продолжения.", aggression: 80, risk: 88, tradeBias: -25, attackBias: 70, simplifyBias: -40, openingDepth: 5, endgameCare: 40, thinkFactor: 0.8 },
  positional: { id: "positional", title: "Позиционный стратег", summary: "Медленно улучшает фигуры и сохраняет напряжение.", aggression: 32, risk: 24, tradeBias: -30, attackBias: 28, simplifyBias: -45, openingDepth: 9, endgameCare: 72, thinkFactor: 1.2 },
  romantic: { id: "romantic", title: "Атакующий романтик", summary: "Любит красивые комбинации и эффектные жертвы ради атаки.", aggression: 95, risk: 82, tradeBias: -35, attackBias: 95, simplifyBias: -35, openingDepth: 6, endgameCare: 35, thinkFactor: 0.9 },
  practical: { id: "practical", title: "Крепкий практик", summary: "Выбирает простые и надёжные ходы.", aggression: 38, risk: 20, tradeBias: 30, attackBias: 30, simplifyBias: 40, openingDepth: 7, endgameCare: 68, thinkFactor: 0.95 },
  unpredictable: { id: "unpredictable", title: "Непредсказуемый", summary: "Иногда выбирает необычное, но законное и осмысленное продолжение.", aggression: 60, risk: 64, tradeBias: -8, attackBias: 50, simplifyBias: -10, openingDepth: 4, endgameCare: 48, thinkFactor: 0.75 },
  patient: { id: "patient", title: "Терпеливый", summary: "Маневрирует и не торопит развязку.", aggression: 28, risk: 22, tradeBias: -12, attackBias: 22, simplifyBias: -15, openingDepth: 8, endgameCare: 78, thinkFactor: 1.3 },
};

const VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function material(game: Chess, color: Color) {
  let total = 0;
  for (const row of game.board()) {
    for (const cell of row) {
      if (cell?.color === color) total += VALUES[cell.type] ?? 0;
    }
  }
  return total;
}

export function personalityBonus(
  fen: string,
  uci: string,
  archetypeId: ArchetypeId,
  elo: number,
  characterId?: string,
): number {
  const style = archetypes[archetypeId];
  const game = new Chess(fen);
  const color = game.turn();
  const before = material(game, color) - material(game, color === "w" ? "b" : "w");
  const to = uci.slice(2, 4) as Square;
  const promotion = uci.length > 4 ? uci[4] : undefined;
  let played;
  try {
    played = game.move({ from: uci.slice(0, 2), to, promotion });
  } catch {
    return -1000;
  }
  if (!played) return -1000;

  const scale = elo >= 2200 ? 0.35 : elo >= 1700 ? 0.55 : elo >= 1200 ? 0.8 : 1;
  let bonus = 0;
  const king = game.findPiece({ type: "k", color: color === "w" ? "b" : "w" })[0] ?? null;
  const captured = played.captured ? VALUES[played.captured] ?? 0 : 0;
  const after = material(game, color) - material(game, color === "w" ? "b" : "w");
  const hung =
    game.attackers(to, color === "w" ? "b" : "w").length > 0 &&
    game.attackers(to, color).length === 0;
  const endgame = material(game, "w") + material(game, "b") <= 26;

  if (played.san.includes("+") || played.san.includes("#")) bonus += style.attackBias * 0.18;
  if (captured > 0) {
    bonus += style.tradeBias * 0.12;
    bonus += style.simplifyBias * 0.08;
  } else {
    bonus -= style.simplifyBias * 0.04;
  }
  if (king) {
    const near =
      Math.max(Math.abs(to.charCodeAt(0) - king.charCodeAt(0)), Math.abs(Number(to[1]) - Number(king[1]))) <= 2;
    if (near) bonus += style.attackBias * 0.12;
  }
  if (after < before && played.san.includes("+")) bonus += style.risk * 0.16;
  if (hung && (VALUES[played.piece] ?? 0) >= 3) bonus -= style.risk > 70 ? 8 : 28;

  if (archetypeId === "tactician" || archetypeId === "trap-lover") {
    let hits = 0;
    for (const row of game.board()) {
      for (const cell of row) {
        if (!cell || cell.color === color || (VALUES[cell.type] ?? 0) < 3) continue;
        if (game.attackers(cell.square, color).length > 0) hits += 1;
      }
    }
    bonus += hits * 7;
  }
  if (archetypeId === "aggressor" || archetypeId === "romantic") {
    if (captured > 0 && (VALUES[played.piece] ?? 0) > captured) bonus += 10;
  }
  if (archetypeId === "defender" || archetypeId === "practical") {
    if (hung) bonus -= 16;
  }
  if (archetypeId === "strategist" || archetypeId === "positional" || archetypeId === "patient") {
    if (played.piece === "n" || played.piece === "b") bonus += 5;
    if (["c4", "c5", "d4", "d5", "e4", "e5"].includes(to)) bonus += 4;
    if (captured > 0 && style.tradeBias < 0) bonus -= 6;
  }
  if (archetypeId === "counter" && captured > 0) bonus += 6;
  if (archetypeId === "endgame-master" && endgame) {
    if (played.piece === "k" || played.piece === "p") bonus += 8;
  }
  if (archetypeId === "risky" || archetypeId === "unpredictable") {
    if (["a", "b", "g", "h"].includes(to[0] ?? "")) bonus += 6;
  }
  if (archetypeId === "opening-specialist" && (played.piece === "n" || played.piece === "b")) bonus += 4;
  if (archetypeId === "universal" && (played.piece === "n" || played.piece === "b")) bonus += 2;

  bonus += characterBonus({
    characterId,
    played,
    game,
    color,
    to,
    captured,
    hung,
    endgame,
    before,
  });

  return bonus * scale;
}

function characterBonus(input: {
  characterId?: string;
  played: { piece: string; san: string };
  game: Chess;
  color: Color;
  to: Square;
  captured: number;
  hung: boolean;
  endgame: boolean;
  before: number;
}) {
  if (!input.characterId) return 0;
  let bonus = 0;
  const pieceValue = VALUES[input.played.piece] ?? 0;

  if (input.characterId === "bobby-the-legend") {
    if (input.hung && pieceValue >= 3) bonus -= 24;
    if (input.played.piece === "n" || input.played.piece === "b") bonus += 4;
    if (["c4", "c5", "d4", "d5", "e4", "e5"].includes(input.to)) bonus += 3;
    if (input.endgame && (input.played.piece === "k" || input.played.piece === "p")) bonus += 7;
    if (input.before >= 1 && !input.hung && (input.played.san.includes("+") || input.captured > 0)) bonus += 5;
  }

  if (input.characterId === "legend") {
    if (input.played.piece === "n" || input.played.piece === "b" || input.played.piece === "k") bonus += 4;
    if (input.captured === 1) bonus += 5;
    if (input.captured >= 3 && input.captured === pieceValue && Math.abs(input.before) <= 1) bonus -= 6;
    if (input.endgame && (input.played.piece === "k" || input.played.piece === "p")) bonus += 8;
    if (input.hung && pieceValue >= 3) bonus -= 12;
  }

  if (input.characterId === "vladimir") {
    let hits = 0;
    for (const row of input.game.board()) {
      for (const cell of row) {
        if (!cell || cell.color === input.color || (VALUES[cell.type] ?? 0) < 3) continue;
        if (input.game.attackers(cell.square, input.color).length > 0) hits += 1;
      }
    }
    bonus += hits * 5;
    if (input.played.san.includes("+")) bonus += 6;
    if (input.before < 0 && input.captured > 0) bonus += 5;
    if (["a", "b", "g", "h"].includes(input.to[0] ?? "") && !input.hung) bonus += 3;
  }

  return bonus;
}

export function thinkDelayMs(archetypeId: ArchetypeId, elo: number, modeFactor: number, characterId?: string) {
  const style = archetypes[archetypeId];
  const characterFactor =
    characterId === "vladimir" ? 0.72 : characterId === "legend" ? 1.12 : characterId === "bobby-the-legend" ? 1.08 : 1;
  const base = 420 + (2200 - elo) * 0.12;
  return Math.round(Math.max(280, Math.min(2400, base * style.thinkFactor * characterFactor * modeFactor)));
}
