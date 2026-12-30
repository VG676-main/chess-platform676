export const regularityRewards = [
  { id: "streak-3", days: 3, title: "Три дня подряд", note: "Знак за три решённые ежедневные задачи подряд." },
  { id: "streak-7", days: 7, title: "Неделя у доски", note: "Знак за семь дней ежедневных задач подряд." },
  { id: "streak-14", days: 14, title: "Две недели ритма", note: "Знак за четырнадцать дней ежедневных задач подряд." },
  { id: "streak-30", days: 30, title: "Месяц задач", note: "Знак за тридцать дней ежедневных задач подряд." },
] as const;

export function moscowDay(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function shiftDay(day: string, delta: number): string {
  const [year, month, date] = day.split("-").map(Number);
  const shifted = new Date(Date.UTC(year!, month! - 1, date! + delta));
  return shifted.toISOString().slice(0, 10);
}

export function dailyPuzzleId(day: string, ids: string[]): string {
  if (ids.length === 0) throw new Error("Банк задач пуст.");
  let hash = 2166136261;
  for (const char of day) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return ids[(hash >>> 0) % ids.length]!;
}

export function streakFromDays(solvedDays: string[], today: string): { current: number; best: number } {
  const days = [...new Set(solvedDays)].sort();
  let best = 0;
  let run = 0;
  let previous = "";
  for (const day of days) {
    run = previous && shiftDay(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  const solved = new Set(days);
  let current = 0;
  let cursor = solved.has(today) ? today : shiftDay(today, -1);
  while (solved.has(cursor)) {
    current += 1;
    cursor = shiftDay(cursor, -1);
  }
  return { current, best };
}

export function earnedRewards(bestStreak: number) {
  return regularityRewards.filter((reward) => bestStreak >= reward.days);
}

export function monthDays(day: string): string[] {
  const [year, month] = day.split("-").map(Number);
  const count = new Date(Date.UTC(year!, month!, 0)).getUTCDate();
  return Array.from({ length: count }, (_, index) => `${day.slice(0, 8)}${String(index + 1).padStart(2, "0")}`);
}
