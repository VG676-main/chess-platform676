import { measuredElo } from "@/lib/bots/strength";
import type { ArchetypeId } from "@/lib/bots/personalities";
import { archetypes } from "@/lib/bots/personalities";
import type { OpeningFamily } from "@/lib/bots/openings";
import { openingNamesFor } from "@/lib/bots/openings";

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
  character({ id: "vladimir", name: "Хикару Молния", targetElo: 2200, archetype: "strategist", style: "Глубокий стратегический план", openings: ["spanish", "queens-gambit", "slav"], strengths: ["Связывает все фигуры одним планом"], weaknesses: ["Не любит хаотичные позиции"], bio: "Хикару Молния — вымышленный персонаж Larpchess. Он строит партию стратегически, а имя не относится к реальному шахматисту." }),
  character({ id: "legend", name: "Magnus King of Kings", targetElo: 2500, archetype: "universal", style: "Очень сильная игра коллекции", openings: ["spanish", "sicilian", "queens-gambit", "indian", "slav"], strengths: ["Точно играет все стадии"], weaknesses: ["Даже сильная игра не гарантирует победу в каждой партии"], bio: "Magnus King of Kings — вымышленный персонаж Larpchess, а рейтинг приблизительный. Это имя не относится к реальному шахматисту." }),
  character({ id: "bobby-the-legend", name: "Bobby the Legend", targetElo: 2900, archetype: "romantic", style: "Самая сильная игра коллекции", openings: ["spanish", "sicilian", "queens-gambit", "indian", "slav"], strengths: ["Считает длинные варианты и держит инициативу"], weaknesses: ["Даже верхняя ступень может ошибиться"], bio: "Bobby the Legend — вымышленный персонаж Larpchess. Это верхняя ступень коллекции, без отсылок к реальным шахматистам." }),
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
    archetypeTitle: archetypes[character.archetype].title,
    style: character.style,
    aggression: character.aggression,
    openings: openingNamesFor(character.openings),
    openingFamilies: character.openings,
    strengths: character.strengths,
    weaknesses: character.weaknesses,
    bio: character.bio,
    category: character.category,
    categoryTitle: categoryTitles[character.category],
    avatar: `/bots/${character.id}.svg`,
  };
}
