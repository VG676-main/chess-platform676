export const botModes = [
  "ordinary",
  "unlimited",
  "fast",
  "blitz",
  "rapid",
  "random",
  "adaptive",
  "challenge",
  "character",
  "series",
] as const;

export type BotMode = (typeof botModes)[number];

export type TimeControl = {
  id: string;
  label: string;
  initialMs: number | null;
  incrementMs: number;
};

export const timeControls: Record<string, TimeControl> = {
  unlimited: { id: "unlimited", label: "Без ограничения", initialMs: null, incrementMs: 0 },
  fast: { id: "fast", label: "Быстрая, 10 минут", initialMs: 10 * 60_000, incrementMs: 0 },
  blitz: { id: "blitz", label: "Блиц, 3+2", initialMs: 3 * 60_000, incrementMs: 2_000 },
  rapid: { id: "rapid", label: "Рапид, 15+10", initialMs: 15 * 60_000, incrementMs: 10_000 },
  ordinary: { id: "ordinary", label: "Обычная, 10 минут", initialMs: 10 * 60_000, incrementMs: 0 },
};

export const modeCatalog: {
  id: BotMode;
  title: string;
  description: string;
  allowsFen: boolean;
  allowsElo: boolean;
  allowsCharacter: boolean;
  defaultClock: string;
}[] = [
  { id: "ordinary", title: "Обычная партия", description: "Встреча с выбранной силой и контролем 10 минут.", allowsFen: true, allowsElo: true, allowsCharacter: true, defaultClock: "ordinary" },
  { id: "unlimited", title: "Без ограничения времени", description: "Часы не идут.", allowsFen: true, allowsElo: true, allowsCharacter: true, defaultClock: "unlimited" },
  { id: "fast", title: "Быстрая партия", description: "По 10 минут на партию.", allowsFen: true, allowsElo: true, allowsCharacter: true, defaultClock: "fast" },
  { id: "blitz", title: "Блиц", description: "3 минуты и 2 секунды за ход.", allowsFen: false, allowsElo: true, allowsCharacter: true, defaultClock: "blitz" },
  { id: "rapid", title: "Рапид", description: "15 минут и 10 секунд за ход.", allowsFen: true, allowsElo: true, allowsCharacter: true, defaultClock: "rapid" },
  { id: "random", title: "Случайная сложность", description: "Соперник выбирается из галереи перед партией.", allowsFen: true, allowsElo: false, allowsCharacter: false, defaultClock: "rapid" },
  { id: "adaptive", title: "Адаптивный бот", description: "Сила меняется только между партиями.", allowsFen: true, allowsElo: false, allowsCharacter: false, defaultClock: "rapid" },
  { id: "challenge", title: "Испытание сильного соперника", description: "Бот заметно сильнее текущей адаптивной силы.", allowsFen: false, allowsElo: false, allowsCharacter: false, defaultClock: "rapid" },
  { id: "character", title: "Игра с персонажем", description: "Вы выбираете соперника из галереи.", allowsFen: true, allowsElo: false, allowsCharacter: true, defaultClock: "rapid" },
  { id: "series", title: "Серия до побед", description: "Партии идут, пока одна сторона не наберёт нужное число побед.", allowsFen: false, allowsElo: true, allowsCharacter: true, defaultClock: "rapid" },
];

export function isBotMode(value: string): value is BotMode {
  return (botModes as readonly string[]).includes(value);
}

export function clockForMode(mode: BotMode, requested?: string | null): TimeControl {
  if (mode === "unlimited") return timeControls.unlimited;
  if (mode === "blitz") return timeControls.blitz;
  if (mode === "fast") return timeControls.fast;
  if (mode === "ordinary") return timeControls.ordinary;
  if (requested && timeControls[requested]) return timeControls[requested];
  return timeControls.rapid;
}

export function thinkFactorForClock(clockId: string) {
  if (clockId === "blitz") return 0.45;
  if (clockId === "fast" || clockId === "ordinary") return 0.7;
  if (clockId === "unlimited") return 1.15;
  return 0.85;
}
