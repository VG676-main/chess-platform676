import { Chess } from "chess.js";
import { openingLines, type OpeningFamily, type OpeningLine } from "@/lib/bots/openings";

export const familyLabels: Record<OpeningFamily, string> = {
  italian: "Итальянская партия",
  spanish: "Испанская партия",
  sicilian: "Сицилианская защита",
  french: "Французская защита",
  "caro-kann": "Каро-Канн",
  "queens-gambit": "Ферзевый гамбит",
  london: "Лондонская система",
  slav: "Славянская защита",
  petrov: "Защита Петрова",
  indian: "Индийские защиты",
  flank: "Фланговые начала",
};

const familyIdeas: Record<OpeningFamily, string> = {
  italian: "Белые быстро выводят слона на c4 и готовят спокойную игру в центре.",
  spanish: "Слон b5 давит на коня c6 и помогает белым бороться за центр.",
  sicilian: "Чёрные отвечают c5 и сразу спорят за поле d4, не копируя ход белых.",
  french: "Чёрные строят пешечный центр через e6 и d5 и готовят контригру против пешки e5.",
  "caro-kann": "Чёрные готовят d5 после c6 и обычно выводят слона до закрытия пешечной цепи.",
  "queens-gambit": "Белые предлагают пешку c4, чтобы отвлечь чёрную пешку d5 и занять центр.",
  london: "Белые рано выводят слона на f4 и строят устойчивую пешечную схему.",
  slav: "Чёрные держат пешку d5 пешкой c6 и сохраняют крепкий центр.",
  petrov: "Чёрные отвечают симметричным Nf6 и сразу атакуют пешку e4.",
  indian: "Чёрные позволяют белым занять центр, а затем атакуют его фигурами и пешками.",
  flank: "Белые начинают с фланга и откладывают прямое занятие центра пешками.",
};

export type OpeningCard = OpeningLine & {
  familyLabel: string;
  idea: string;
};

export const openingCatalog: OpeningCard[] = openingLines.map((line) => ({
  ...line,
  familyLabel: familyLabels[line.family],
  idea: familyIdeas[line.family],
}));

export function openingById(id: string) {
  return openingCatalog.find((line) => line.id === id) ?? null;
}

export function fenAfter(moves: string[], ply: number) {
  const game = new Chess();
  for (const san of moves.slice(0, ply)) {
    const played = game.move(san);
    if (!played) throw new Error("Дебютная линия записана неверно.");
  }
  return game.fen();
}

export function detectOpening(moves: string[]) {
  let best: { id: string; name: string; matched: number } | null = null;
  for (const line of openingLines) {
    let matched = 0;
    while (matched < line.moves.length && matched < moves.length && line.moves[matched] === moves[matched]) {
      matched += 1;
    }
    if (matched >= 2 && (!best || matched > best.matched)) {
      best = { id: line.id, name: line.name, matched };
    }
  }
  return best;
}

export function nextBookMove(line: { moves: string[] }, ply: number) {
  return line.moves[ply] ?? null;
}
