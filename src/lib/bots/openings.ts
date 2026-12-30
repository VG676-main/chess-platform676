import { Chess } from "chess.js";
import type { ArchetypeId } from "@/lib/bots/personalities";
import { archetypes } from "@/lib/bots/personalities";

export type OpeningFamily =
  | "italian"
  | "spanish"
  | "sicilian"
  | "french"
  | "caro-kann"
  | "queens-gambit"
  | "london"
  | "slav"
  | "petrov"
  | "indian"
  | "flank";

export type OpeningLine = {
  id: string;
  name: string;
  family: OpeningFamily;
  moves: string[];
  minElo: number;
  styles: ArchetypeId[];
};

export const openingLines: OpeningLine[] = [
  { id: "italian-quiet", name: "Итальянская партия", family: "italian", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d3", "d6"], minElo: 400, styles: ["practical", "defender", "universal", "patient"] },
  { id: "italian-attack", name: "Итальянская партия, атака", family: "italian", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "b4", "Bb6", "a4", "a6"], minElo: 700, styles: ["aggressor", "romantic", "trap-lover", "risky"] },
  { id: "spanish-closed", name: "Испанская партия", family: "spanish", moves: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6"], minElo: 900, styles: ["strategist", "positional", "opening-specialist", "universal"] },
  { id: "spanish-berlin", name: "Берлинская защита", family: "spanish", moves: ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6", "O-O", "Nxe4", "d4", "Nd6"], minElo: 1400, styles: ["defender", "practical", "endgame-master", "counter"] },
  { id: "sicilian-najdorf", name: "Сицилианская защита Найдорфа", family: "sicilian", moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"], minElo: 1100, styles: ["tactician", "counter", "risky", "aggressor", "strategist"] },
  { id: "sicilian-classical", name: "Сицилианская, классика", family: "sicilian", moves: ["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "d6"], minElo: 800, styles: ["universal", "opening-specialist", "tactician"] },
  { id: "sicilian-alapin", name: "Сицилианская, Алапин", family: "sicilian", moves: ["e4", "c5", "c3", "Nf6", "e5", "Nd5", "d4", "cxd4"], minElo: 1000, styles: ["practical", "strategist", "positional"] },
  { id: "french-advance", name: "Французская защита", family: "french", moves: ["e4", "e6", "d4", "d5", "e5", "c5", "c3", "Nc6", "Nf3", "Qb6"], minElo: 800, styles: ["defender", "counter", "positional", "patient"] },
  { id: "french-tarrasch", name: "Французская, Тарраш", family: "french", moves: ["e4", "e6", "d4", "d5", "Nd2", "Nf6", "e5", "Nfd7", "Bd3", "c5"], minElo: 1200, styles: ["strategist", "opening-specialist", "universal"] },
  { id: "caro-classical", name: "Каро-Канн", family: "caro-kann", moves: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5", "Ng3", "Bg6"], minElo: 700, styles: ["defender", "practical", "patient", "endgame-master"] },
  { id: "caro-advance", name: "Каро-Канн, атака", family: "caro-kann", moves: ["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6", "Be2", "c5"], minElo: 1000, styles: ["positional", "universal", "counter"] },
  { id: "qgd-orthodox", name: "Ферзевый гамбит", family: "queens-gambit", moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7", "e3", "O-O"], minElo: 900, styles: ["strategist", "positional", "opening-specialist", "practical"] },
  { id: "qga", name: "Принятый ферзевый гамбит", family: "queens-gambit", moves: ["d4", "d5", "c4", "dxc4", "Nf3", "Nf6", "e3", "e6", "Bxc4", "c5"], minElo: 1100, styles: ["universal", "tactician", "counter"] },
  { id: "london", name: "Лондонская система", family: "london", moves: ["d4", "d5", "Bf4", "Nf6", "e3", "e6", "Nf3", "Bd6", "Bg3", "O-O"], minElo: 500, styles: ["practical", "patient", "defender", "universal"] },
  { id: "london-indian", name: "Лондон против индийской", family: "london", moves: ["d4", "Nf6", "Bf4", "g6", "e3", "Bg7", "Nf3", "O-O", "Be2", "d6"], minElo: 800, styles: ["practical", "patient", "positional"] },
  { id: "slav", name: "Славянская защита", family: "slav", moves: ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4", "a4", "Bf5"], minElo: 1000, styles: ["defender", "practical", "strategist", "opening-specialist"] },
  { id: "semi-slav", name: "Полуславянская защита", family: "slav", moves: ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "e6", "Bg5", "h6"], minElo: 1400, styles: ["positional", "opening-specialist", "universal"] },
  { id: "petrov", name: "Защита Петрова", family: "petrov", moves: ["e4", "e5", "Nf3", "Nf6", "Nxe5", "d6", "Nf3", "Nxe4", "d4", "d5"], minElo: 900, styles: ["defender", "counter", "endgame-master", "practical"] },
  { id: "kid", name: "Староиндийская защита", family: "indian", moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O"], minElo: 1000, styles: ["counter", "aggressor", "risky", "tactician"] },
  { id: "nimzo", name: "Защита Нимцовича", family: "indian", moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "Qc2", "O-O", "a3", "Bxc3+", "Qxc3", "b6"], minElo: 1300, styles: ["positional", "strategist", "opening-specialist", "universal"] },
  { id: "queens-indian", name: "Новоиндийская защита", family: "indian", moves: ["d4", "Nf6", "c4", "e6", "Nf3", "b6", "g3", "Ba6", "b3", "Bb4+"], minElo: 1200, styles: ["positional", "patient", "defender"] },
  { id: "english", name: "Английское начало", family: "flank", moves: ["c4", "e5", "Nc3", "Nf6", "Nf3", "Nc6", "g3", "d5"], minElo: 800, styles: ["unpredictable", "strategist", "positional", "universal"] },
  { id: "reti", name: "Дебют Рети", family: "flank", moves: ["Nf3", "d5", "g3", "Nf6", "Bg2", "e6", "O-O", "Be7"], minElo: 700, styles: ["unpredictable", "patient", "positional"] },
  { id: "beginner-e4", name: "Открытая игра", family: "italian", moves: ["e4", "e5", "Nf3", "Nc6", "Nc3", "Nf6"], minElo: 100, styles: ["universal", "practical", "aggressor", "unpredictable"] },
  { id: "beginner-d4", name: "Закрытая игра", family: "london", moves: ["d4", "d5", "Nf3", "Nf6", "e3", "e6"], minElo: 100, styles: ["defender", "patient", "practical"] },
];

function positionKey(fen: string) {
  return fen.split(" ").slice(0, 4).join(" ");
}

type BookMove = { san: string; line: OpeningLine };
const book = new Map<string, BookMove[]>();

for (const line of openingLines) {
  const game = new Chess();
  for (const san of line.moves) {
    const key = positionKey(game.fen());
    const list = book.get(key) ?? [];
    if (!list.some((item) => item.san === san && item.line.id === line.id)) {
      list.push({ san, line });
    }
    book.set(key, list);
    if (!game.move(san)) throw new Error(`Некорректная дебютная линия ${line.id}: ${san}`);
  }
}

function hashText(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function bookMove(input: {
  fen: string;
  historyLength: number;
  elo: number;
  archetype: ArchetypeId;
  characterId: string;
  preferredFamilies: OpeningFamily[];
  preferredLines?: string[];
  whiteFirstMove?: string;
  openingBonus?: number;
}): { san: string; name: string } | null {
  const style = archetypes[input.archetype];
  const depthLimit =
    (input.elo < 700 ? Math.min(4, style.openingDepth) : input.elo < 1400 ? style.openingDepth : style.openingDepth + 2) +
    (input.openingBonus ?? 0);
  if (input.historyLength >= depthLimit) return null;
  if (input.elo < 350 && input.historyLength >= 2 && hashText(input.fen) % 3 === 0) return null;

  const turn = new Chess(input.fen).turn();
  const options = (book.get(positionKey(input.fen)) ?? []).filter((item) => {
    if (item.line.minElo > input.elo + 250) return false;
    if (input.whiteFirstMove && input.historyLength === 0 && turn === "w" && item.san !== input.whiteFirstMove) return false;
    return true;
  });
  if (options.length === 0) return null;

  const ranked = options
    .map((item) => {
      let score = 10;
      if (item.line.styles.includes(input.archetype)) score += 8;
      if (input.preferredFamilies.includes(item.line.family)) score += 10;
      if (input.preferredLines?.includes(item.line.id)) score += 18;
      if (input.elo < 800 && item.line.minElo <= 500) score += 4;
      if (input.elo >= 1600 && item.line.minElo >= 900) score += 5;
      if (input.archetype === "unpredictable" && item.line.family === "flank") score += 6;
      const jitter = hashText(`${input.characterId}:${input.fen}:${item.san}:${item.line.id}`) % 5;
      return { item, score: score + jitter };
    })
    .sort((a, b) => b.score - a.score);

  const chosen = ranked[0]?.item;
  if (!chosen) return null;
  const probe = new Chess(input.fen);
  const played = probe.move(chosen.san);
  if (!played) return null;
  return { san: played.san, name: chosen.line.name };
}

export function openingNamesFor(families: OpeningFamily[]) {
  return [
    ...new Set(openingLines.filter((line) => families.includes(line.family)).map((line) => line.name)),
  ];
}

export function openingNamesForLines(lineIds: string[]) {
  return [
    ...new Set(openingLines.filter((line) => lineIds.includes(line.id)).map((line) => line.name)),
  ];
}
