export const COLLECTIONS_KEY = "larpchess_collections_v1";

export type Collections = {
  boards: string[];
  pieces: string[];
  backgrounds: string[];
  themes: string[];
};

export function emptyCollections(): Collections {
  return { boards: [], pieces: [], backgrounds: [], themes: [] };
}

export function parseCollections(value: unknown): Collections {
  const empty = emptyCollections();
  if (!value || typeof value !== "object") return empty;
  const raw = value as Partial<Collections>;
  const list = (items: unknown) =>
    Array.isArray(items)
      ? [...new Set(items.filter((item): item is string => typeof item === "string" && item.length <= 40))].slice(0, 120)
      : [];
  return {
    boards: list(raw.boards),
    pieces: list(raw.pieces),
    backgrounds: list(raw.backgrounds),
    themes: list(raw.themes),
  };
}

export function readCollections(): Collections {
  if (typeof window === "undefined") return emptyCollections();
  try {
    return parseCollections(JSON.parse(window.localStorage.getItem(COLLECTIONS_KEY) ?? "null"));
  } catch {
    return emptyCollections();
  }
}

export function writeCollections(collections: Collections) {
  window.localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(parseCollections(collections)));
}

export function toggleCollection(collections: Collections, group: keyof Collections, id: string): Collections {
  const current = collections[group];
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  return { ...collections, [group]: next };
}
