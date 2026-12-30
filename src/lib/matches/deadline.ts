export const RESPONSE_DAY_OPTIONS = [null, 1, 3, 7] as const;

export type ResponseDays = (typeof RESPONSE_DAY_OPTIONS)[number];

export function parseResponseDays(value: unknown): ResponseDays | undefined {
  if (value === null || value === "none" || value === "") return null;
  const days = typeof value === "number" ? value : Number(value);
  if (days === 1 || days === 3 || days === 7) return days;
  return undefined;
}

export function deadlineFrom(now: Date, days: number | null): Date | null {
  if (!days) return null;
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
}

export function isDeadlineExpired(
  deadline: Date | null | undefined,
  now: Date,
): boolean {
  return Boolean(deadline && deadline.getTime() <= now.getTime());
}

export function responseLimitLabel(days: number | null): string {
  if (!days) return "Без ограничения срока ответа";
  if (days === 1) return "Срок ответа: 1 день";
  if (days === 7) return "Срок ответа: 7 дней";
  return `Срок ответа: ${days} дня`;
}
