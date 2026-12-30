export function safeReturnPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.includes("\\") || value.includes("://") || value.includes("..")) {
    return null;
  }

  const path = value.split("?")[0] ?? value;
  if (path === "/play" || path === "/play/local" || path === "/bots" || path === "/bots/tournaments") return path;
  if (/^\/bots\/[A-Za-z0-9_-]+$/.test(path)) return path;
  if (/^\/play\/bot\/[A-Za-z0-9_-]+$/.test(path)) return path;
  if (/^\/play\/[A-Za-z0-9_-]+$/.test(path)) return path;
  if (/^\/invite\/[A-Za-z0-9_-]+$/.test(path)) return path;
  return null;
}
