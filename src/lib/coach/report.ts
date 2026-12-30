import { detectOpening } from "@/lib/openings/library";
import { reasonLabels, type ErrorReasonId } from "@/lib/analysis/explain";
import type { ClassifiedMove, GameReport } from "@/lib/analysis/classify";

export type CoachGame = {
  id: string;
  outcome: "win" | "loss" | "draw";
  playerColor: "w" | "b";
  moves: string[];
  analysis: GameReport | null;
};

export type ReplayItem = {
  historyId: string;
  ply: number;
  fen: string;
  played: string;
  bestSan: string;
  explanation: string;
};

export type CoachReport = {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  analyzed: number;
  accuracy: number | null;
  puzzlesSolved: number;
  puzzlesFailed: number;
  trainingSolved: number;
  dailyStreak: number;
  openings: { name: string; games: number; wins: number }[];
  phases: { opening: number; middlegame: number; endgame: number };
  reasons: { id: ErrorReasonId; label: string; count: number }[];
  strengths: string[];
  weaknesses: string[];
  nullLine: string;
  replays: ReplayItem[];
};

function playerMoves(game: CoachGame): ClassifiedMove[] {
  if (!game.analysis) return [];
  return game.analysis.moves.filter((move) => move.color === game.playerColor);
}

function isError(move: ClassifiedMove) {
  return ["inaccuracy", "mistake", "blunder", "missed-win", "missed-opportunity"].includes(move.classification);
}

export function buildCoachReport(input: {
  games: CoachGame[];
  puzzlesSolved: number;
  puzzlesFailed: number;
  trainingSolved: number;
  dailyStreak: number;
  replayFens?: Record<string, string[]>;
}): CoachReport {
  const wins = input.games.filter((game) => game.outcome === "win").length;
  const losses = input.games.filter((game) => game.outcome === "loss").length;
  const draws = input.games.filter((game) => game.outcome === "draw").length;
  const analyzedGames = input.games.filter((game) => game.analysis);
  const accuracies = analyzedGames.map((game) => {
    const report = game.analysis!;
    return game.playerColor === "w" ? report.white.accuracy : report.black.accuracy;
  });
  const accuracy = accuracies.length ? accuracies.reduce((sum, value) => sum + value, 0) / accuracies.length : null;

  const openingMap = new Map<string, { name: string; games: number; wins: number }>();
  for (const game of input.games) {
    const opening = detectOpening(game.moves);
    if (!opening) continue;
    const row = openingMap.get(opening.name) ?? { name: opening.name, games: 0, wins: 0 };
    row.games += 1;
    if (game.outcome === "win") row.wins += 1;
    openingMap.set(opening.name, row);
  }

  const phases = { opening: 0, middlegame: 0, endgame: 0 };
  const reasonCount = new Map<ErrorReasonId, number>();
  const replays: ReplayItem[] = [];
  for (const game of analyzedGames) {
    const fens = input.replayFens?.[game.id] ?? [];
    for (const move of playerMoves(game)) {
      if (!isError(move)) continue;
      phases[move.phase] += 1;
      for (const reason of move.reasons) reasonCount.set(reason, (reasonCount.get(reason) ?? 0) + 1);
      if (["blunder", "missed-win", "mistake"].includes(move.classification) && fens[move.ply - 1]) {
        replays.push({
          historyId: game.id,
          ply: move.ply,
          fen: fens[move.ply - 1]!,
          played: move.san,
          bestSan: move.bestSan,
          explanation: move.explanation,
        });
      }
    }
  }

  const reasons = [...reasonCount.entries()]
    .map(([id, count]) => ({ id, label: reasonLabels[id], count }))
    .sort((a, b) => b.count - a.count);

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  if (input.games.length > 0 && wins > losses) strengths.push("Побед больше, чем поражений.");
  if (accuracy != null && accuracy >= 80) strengths.push(`Средняя точность разобранных партий ${accuracy.toFixed(1)}%.`);
  if (input.puzzlesSolved >= 3) strengths.push(`Решено задач: ${input.puzzlesSolved}.`);
  if (input.dailyStreak >= 3) strengths.push(`Серия ежедневных задач: ${input.dailyStreak}.`);
  if (analyzedGames.length === 0) {
    weaknesses.push("Разобранных партий пока нет, поэтому точность и типы ошибок ещё не посчитаны.");
  } else {
    const worstPhase = (Object.entries(phases) as [keyof typeof phases, number][]).sort((a, b) => b[1] - a[1])[0];
    if (worstPhase && worstPhase[1] > 0) {
      const labels = { opening: "дебюте", middlegame: "миттельшпиле", endgame: "эндшпиле" };
      weaknesses.push(`Больше всего ошибок в ${labels[worstPhase[0]]}: ${worstPhase[1]}.`);
    }
    if (reasons[0]) weaknesses.push(`Частая причина ошибок: ${reasons[0].label.toLowerCase()}.`);
    if (accuracy != null && accuracy < 70) weaknesses.push(`Средняя точность разобранных партий ${accuracy.toFixed(1)}%.`);
  }
  if (input.puzzlesFailed > input.puzzlesSolved) weaknesses.push("Неверных задач больше, чем решённых. Их стоит повторить.");
  if (strengths.length === 0) strengths.push("Сильные стороны появятся после партий, задач и разборов.");

  const nullLine =
    analyzedGames.length === 0
      ? "Сыграйте партию и откройте её разбор. Тогда я смогу говорить о ваших ошибках по фактам."
      : weaknesses[0] ?? "По разобранным партиям крупных слабых мест не видно. Можно закрепить задачи и дебюты.";

  return {
    games: input.games.length,
    wins,
    losses,
    draws,
    analyzed: analyzedGames.length,
    accuracy,
    puzzlesSolved: input.puzzlesSolved,
    puzzlesFailed: input.puzzlesFailed,
    trainingSolved: input.trainingSolved,
    dailyStreak: input.dailyStreak,
    openings: [...openingMap.values()].sort((a, b) => b.games - a.games),
    phases,
    reasons,
    strengths,
    weaknesses,
    nullLine,
    replays: replays.slice(0, 8),
  };
}

export type PlanItem = {
  id: string;
  title: string;
  detail: string;
  href: string;
};

export function buildLearningPlan(report: CoachReport): PlanItem[] {
  const items: PlanItem[] = [
    {
      id: "daily",
      title: "Решить задачу дня",
      detail: "Ежедневная задача сохраняет серию и не меняет силу игры.",
      href: "/puzzles",
    },
  ];
  if (report.games === 0) {
    items.push({
      id: "play",
      title: "Сыграть партию",
      detail: "Без завершённых партий статистика и план остаются пустыми.",
      href: "/play",
    });
  }
  if (report.analyzed === 0) {
    items.push({
      id: "analyze",
      title: "Разобрать партию",
      detail: "Точность и типы ошибок считаются только по сохранённому разбору Stockfish.",
      href: "/analysis",
    });
  }
  if (report.phases.endgame > 0) {
    items.push({
      id: "endgame",
      title: "Потренировать эндшпиль",
      detail: "В разобранных партиях есть ошибки в окончаниях.",
      href: "/learn",
    });
  } else {
    items.push({
      id: "tactics",
      title: "Решить тактическую задачу",
      detail: "Задачи закрепляют расчёт и типовые удары.",
      href: "/puzzles",
    });
  }
  if (report.openings[0]) {
    items.push({
      id: "opening",
      title: `Повторить дебют: ${report.openings[0].name}`,
      detail: "Этот дебют чаще всего встречался в ваших партиях.",
      href: "/openings",
    });
  } else {
    items.push({
      id: "opening-study",
      title: "Открыть дебютную библиотеку",
      detail: "Выберите линию, пройдите её на доске и сохраните в личную книгу.",
      href: "/openings",
    });
  }
  if (report.replays.length > 0) {
    items.push({
      id: "replay",
      title: "Повторить свою ошибку",
      detail: "Вернитесь к позиции, где разбор нашёл более сильный ход.",
      href: "/learn",
    });
  }
  return items;
}
