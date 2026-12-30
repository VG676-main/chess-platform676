export const puzzleThemes = [
  "mate1",
  "mate2",
  "mate3",
  "mate4",
  "material",
  "shot",
  "fork",
  "pin",
  "double",
  "discovered",
  "deflection",
  "attraction",
  "overload",
  "defender",
  "zwischenzug",
  "sacrifice",
  "combination",
  "save",
  "draw",
  "defend",
] as const;

export const puzzleDifficulties = [
  "beginner",
  "easy",
  "medium",
  "advanced",
  "hard",
  "expert",
  "master",
] as const;

export type PuzzleTheme = (typeof puzzleThemes)[number];
export type PuzzleDifficulty = (typeof puzzleDifficulties)[number];
export type PuzzleGoal = "mate" | "material" | "draw" | "defend";

export type Puzzle = {
  id: string;
  fen: string;
  theme: PuzzleTheme;
  themes: PuzzleTheme[];
  difficulty: PuzzleDifficulty;
  goal: PuzzleGoal;
  mateIn?: number;
  prompt: string;
  solution: string[];
  explanation: string;
  continuation: string;
};

export type PublicPuzzle = Omit<Puzzle, "solution" | "explanation" | "continuation"> & {
  side: "w" | "b";
};

export const themeLabels: Record<PuzzleTheme, string> = {
  mate1: "Мат в 1",
  mate2: "Мат в 2",
  mate3: "Мат в 3",
  mate4: "Мат в 4",
  material: "Выигрыш материала",
  shot: "Тактический удар",
  fork: "Вилка",
  pin: "Связка",
  double: "Двойной удар",
  discovered: "Вскрытое нападение",
  deflection: "Отвлечение",
  attraction: "Завлечение",
  overload: "Перегрузка",
  defender: "Уничтожение защитника",
  zwischenzug: "Промежуточный ход",
  sacrifice: "Жертва",
  combination: "Комбинация",
  save: "Спасение трудной позиции",
  draw: "Найти ничью",
  defend: "Защита от угрозы",
};

export const difficultyLabels: Record<PuzzleDifficulty, string> = {
  beginner: "Новичок",
  easy: "Лёгкая",
  medium: "Средняя",
  advanced: "Продвинутая",
  hard: "Сложная",
  expert: "Эксперт",
  master: "Мастер",
};

export function sideToMove(fen: string): "w" | "b" {
  return fen.split(" ")[1] === "b" ? "b" : "w";
}

export function publicPuzzle(puzzle: Puzzle): PublicPuzzle {
  return {
    id: puzzle.id,
    fen: puzzle.fen,
    theme: puzzle.theme,
    themes: puzzle.themes,
    difficulty: puzzle.difficulty,
    goal: puzzle.goal,
    mateIn: puzzle.mateIn,
    prompt: puzzle.prompt,
    side: sideToMove(puzzle.fen),
  };
}

export function speedLimitMs(difficulty: PuzzleDifficulty): number {
  const limits: Record<PuzzleDifficulty, number> = {
    beginner: 45000,
    easy: 40000,
    medium: 35000,
    advanced: 30000,
    hard: 28000,
    expert: 25000,
    master: 22000,
  };
  return limits[difficulty];
}
