export const analysisLevels = {
  quick: {
    id: "quick",
    name: "Быстрый анализ",
    depth: 8,
    movetimeMs: 2500,
    multiPv: 3,
    note: "Короткий расчёт. Удобен, чтобы быстро увидеть оценку и главные ходы.",
  },
  standard: {
    id: "standard",
    name: "Стандартный анализ",
    depth: 12,
    movetimeMs: 6000,
    multiPv: 3,
    note: "Обычный разбор партии. Считает дольше быстрого и точнее видит тактику.",
  },
  deep: {
    id: "deep",
    name: "Глубокий анализ",
    depth: 16,
    movetimeMs: 12000,
    multiPv: 4,
    note: "Больше глубина и время. Полный разбор партии заметно дольше стандартного.",
  },
  maximum: {
    id: "maximum",
    name: "Максимально подробный анализ",
    depth: 22,
    movetimeMs: 25000,
    multiPv: 5,
    note: "Самый долгий режим. Он сильнее нагружает сервер, и разбор длинной партии может занять несколько минут.",
  },
} as const;

export type AnalysisLevelId = keyof typeof analysisLevels;

export function analysisLevel(id: string) {
  return analysisLevels[id as AnalysisLevelId] ?? analysisLevels.standard;
}
