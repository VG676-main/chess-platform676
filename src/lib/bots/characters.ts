import { measuredElo } from "@/lib/bots/strength";
import type { ArchetypeId } from "@/lib/bots/personalities";
import { archetypes } from "@/lib/bots/personalities";
import type { OpeningFamily } from "@/lib/bots/openings";
import { openingNamesFor, openingNamesForLines } from "@/lib/bots/openings";

export type BotCategory = "novice" | "amateur" | "strong" | "expert";

export type CharacterDef = {
  id: string;
  name: string;
  targetElo: number;
  archetype: ArchetypeId;
  style: string;
  aggression: number;
  openings: OpeningFamily[];
  strengths: string[];
  weaknesses: string[];
  bio: string;
  motto?: string;
  playNotes?: string[];
  roleTitle?: string;
  preferredLines?: string[];
  displayLines?: string[];
  whiteFirstMove?: string;
  openingBonus?: number;
  category: BotCategory;
};

export function categoryFor(elo: number): BotCategory {
  if (elo < 500) return "novice";
  if (elo < 1200) return "amateur";
  if (elo < 1800) return "strong";
  return "expert";
}

function character(
  input: Omit<CharacterDef, "category" | "aggression"> & { aggression?: number },
): CharacterDef {
  return {
    ...input,
    aggression: input.aggression ?? archetypes[input.archetype].aggression,
    category: categoryFor(input.targetElo),
  };
}

export const adaptiveCharacterId = "mirror";

export const adaptiveCharacter: CharacterDef = character({
  id: adaptiveCharacterId,
  name: "mirror?",
  targetElo: 1000,
  archetype: "universal",
  style: "Подстраивается под силу соперника между партиями",
  openings: ["italian", "queens-gambit", "sicilian", "london"],
  strengths: ["Меняет силу только после партии"],
  weaknesses: ["Во время партии сила не меняется"],
  bio: "mirror? — отдельный соперник Larpchess. Его сила следует за вашей адаптивной оценкой и меняется только между партиями.",
});

export const characters: CharacterDef[] = [
  character({ id: "oliver", name: "Oliver", targetElo: 400, archetype: "defender", style: "Крепкая, но неуверенная защита", openings: ["french", "caro-kann"], strengths: ["Держит короля рядом со своими фигурами"], weaknesses: ["Медленно развивает фигуры"], bio: "Oliver предпочитает не раскрываться, пока позиция неясна." }),
  character({ id: "leo", name: "Leo", targetElo: 800, archetype: "counter", style: "Ожидание ошибки и ответный удар", openings: ["french", "petrov"], strengths: ["Наказывает слишком резкую атаку"], weaknesses: ["Сам редко создаёт угрозы первым"], bio: "Leo отдаёт инициативу и отвечает, когда соперник раскрывается." }),
  character({ id: "victor", name: "Victor", targetElo: 1000, archetype: "universal", style: "Ровная игра во всех стадиях", openings: ["italian", "queens-gambit"], strengths: ["Держит позицию без грубых зевков чаще, чем слабые боты"], weaknesses: ["Не имеет ярко выраженного плана"], bio: "Victor играет понятно и подстраивается под позицию." }),
  character({ id: "daniel", name: "Daniel", targetElo: 1200, archetype: "strategist", style: "План на несколько ходов", openings: ["spanish", "slav"], strengths: ["Связывает развитие с центром"], weaknesses: ["Иногда опаздывает с конкретной угрозой"], bio: "Daniel строит партию вокруг центра и развития." }),
  character({ id: "marcus", name: "Marcus", targetElo: 1500, archetype: "tactician", style: "Точная тактика", openings: ["sicilian", "indian"], strengths: ["Считает короткие комбинации"], weaknesses: ["Может переоценить активность"], bio: "Marcus ищет форсированные продолжения и двойные удары." }),
  character({ id: "elena", name: "Елена", targetElo: 1750, archetype: "counter", style: "Контригра по слабостям", openings: ["french", "indian"], strengths: ["Использует раскрытого короля соперника"], weaknesses: ["Иногда слишком долго ждёт"], bio: "Елена позволяет сопернику наступать и отвечает по слабостям." }),
  character({ id: "sebastian", name: "King of LARP", targetElo: 2000, archetype: "practical", style: "Сильная игра во всех стадиях", openings: ["spanish", "sicilian", "queens-gambit"], strengths: ["Подстраивается под позицию"], weaknesses: ["Не имеет одной слабости, на которую легко сыграть"], bio: "King of LARP играет ровно и выбирает план по позиции." }),
  character({
    id: "vladimir",
    name: "Hikaru The Lightning",
    targetElo: 2200,
    archetype: "tactician",
    roleTitle: "Тактический универсал",
    style: "Быстро находит тактику и ставит неудобные задачи",
    openings: ["sicilian", "indian", "italian"],
    preferredLines: ["sicilian-najdorf", "sicilian-classical", "kid", "italian-attack"],
    strengths: ["Быстро находит тактические возможности", "Опасен в сложных комбинациях", "Находит ресурсы в защите"],
    weaknesses: ["Сильнее всего в живой позиции, где есть конкретные угрозы"],
    motto: "Думай быстрее. Считай точнее",
    playNotes: [
      "Любит активные и динамичные позиции.",
      "Хорошо чувствует инициативу и нестандартные решения.",
      "Силен в блице и рапиде.",
      "Может создавать практические проблемы даже в равных позициях.",
      "Даже один неточный ход может привести к опасной атаке.",
    ],
    bio: "Hikaru The Lightning — вымышленный персонаж Larpchess. Имя не относится к реальному шахматисту.",
  }),
  character({
    id: "legend",
    name: "Magnus King of Kings",
    targetElo: 2500,
    archetype: "universal",
    roleTitle: "Универсал-практик",
    style: "Позиционное давление, манёвры и сильный эндшпиль",
    openings: ["spanish", "sicilian", "queens-gambit", "indian", "slav"],
    strengths: ["Играет почти любые позиции", "Использует слабые пешки и слабые поля", "Хорошо ведёт долгие окончания"],
    weaknesses: ["Не обязан выигрывать быстро и может долго ждать ошибку"],
    motto: "Я не обязан выиграть быстро. Мне достаточно, чтобы ты ошибся",
    playNotes: [
      "Сильнейшая сторона — позиционное давление.",
      "Не боится долгих партий и может долго маневрировать.",
      "Не спешит с разменами, если они невыгодны.",
      "Умеет менять стиль в зависимости от позиции.",
      "Может заставить проиграть позицию, которая казалась равной.",
    ],
    bio: "Magnus King of Kings — вымышленный персонаж Larpchess, а рейтинг приблизительный. Это имя не относится к реальному шахматисту.",
  }),
  character({
    id: "bobby-the-legend",
    name: "Bobby the Legend",
    targetElo: 2900,
    archetype: "strategist",
    roleTitle: "Классический стратег",
    aggression: 46,
    style: "Активные фигуры, инициатива и давление из небольшого преимущества",
    openings: ["spanish", "italian", "sicilian", "indian"],
    preferredLines: ["sicilian-najdorf", "kid"],
    displayLines: ["spanish-closed", "italian-quiet", "sicilian-najdorf", "kid"],
    whiteFirstMove: "e4",
    openingBonus: 4,
    strengths: ["Серьёзно готовит дебют", "Реализует небольшое преимущество", "Опасен в технических окончаниях"],
    weaknesses: ["Не жертвует материал без веской причины"],
    motto: "Каждый ход должен иметь смысл",
    playNotes: [
      "За белых играет 1.e4.",
      "За чёрных любит сицилианскую защиту Найдорфа и староиндийскую защиту.",
      "Предпочитает активные фигуры и инициативу.",
      "Может атаковать, но бережёт материал.",
      "Получив даже небольшое преимущество, постепенно усиливает давление.",
    ],
    bio: "Bobby the Legend — вымышленный персонаж Larpchess. Это верхняя ступень коллекции, без отсылок к реальным шахматистам.",
  }),
];

export const categoryTitles: Record<BotCategory, string> = {
  novice: "Новички",
  amateur: "Любители",
  strong: "Сильные игроки",
  expert: "Эксперты",
};

export function getCharacter(id: string) {
  if (id === adaptiveCharacter.id) return adaptiveCharacter;
  return characters.find((item) => item.id === id) ?? null;
}

export function characterForElo(elo: number) {
  return [...characters].sort(
    (a, b) => Math.abs(a.targetElo - elo) - Math.abs(b.targetElo - elo) || a.targetElo - b.targetElo,
  )[0]!;
}

export function galleryCharacters() {
  return [...characters, adaptiveCharacter];
}

export function characterPublic(character: CharacterDef) {
  return {
    id: character.id,
    name: character.name,
    targetElo: character.targetElo,
    elo: measuredElo(character.targetElo),
    archetype: character.archetype,
    archetypeTitle: character.roleTitle ?? archetypes[character.archetype].title,
    style: character.style,
    aggression: character.aggression,
    motto: character.motto ?? null,
    playNotes: character.playNotes ?? [],
    openings: character.displayLines?.length
      ? openingNamesForLines(character.displayLines)
      : character.preferredLines?.length
        ? openingNamesForLines(character.preferredLines)
        : openingNamesFor(character.openings),
    openingFamilies: character.openings,
    strengths: character.strengths,
    weaknesses: character.weaknesses,
    bio: character.bio,
    category: character.category,
    categoryTitle: categoryTitles[character.category],
    avatar: `/bots/${character.id}.svg`,
  };
}
