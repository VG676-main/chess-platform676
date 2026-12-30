"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { persistAppearance, useAppearance } from "@/components/customize/AppearanceProvider";
import { PieceMark } from "@/components/customize/PieceMark";
import { appearanceFromTheme } from "@/lib/customize/appearance";
import {
  backgroundById,
  backgrounds,
  boardById,
  boards,
  pieceSetById,
  pieceSets,
  themeById,
  themes,
} from "@/lib/customize/catalog";
import { boardTextureUrl, paintBackground } from "@/lib/customize/textures";
import {
  emptyCollections,
  readCollections,
  toggleCollection,
  writeCollections,
  type Collections,
} from "@/lib/customize/collections";

type Group = "boards" | "pieces" | "backgrounds" | "themes";

export function ChessShop() {
  const appearance = useAppearance();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group>("boards");
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [collections, setCollections] = useState<Collections | null>(null);
  const shown = collections ?? (ready ? readCollections() : emptyCollections());

  useEffect(() => {
    void fetch("/api/collections", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { signedIn?: boolean; collections?: Collections | null }) => {
        if (data.signedIn && data.collections) {
          writeCollections(data.collections);
          setCollections(data.collections);
          return;
        }
        if (!data.signedIn) return;
        const local = readCollections();
        void fetch("/api/collections", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ collections: local }),
        });
      })
      .catch(() => undefined);
  }, []);

  const needle = query.toLowerCase();
  const items = useMemo(() => {
    if (group === "boards") return boards.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(needle));
    if (group === "pieces") return pieceSets.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(needle));
    if (group === "backgrounds") return backgrounds.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(needle));
    return themes.filter((item) => item.name.toLowerCase().includes(needle));
  }, [group, needle]);

  async function saveCollections(next: Collections) {
    writeCollections(next);
    setCollections(next);
    try {
      const response = await fetch("/api/collections", { cache: "no-store" });
      const data = (await response.json()) as { signedIn?: boolean };
      if (!data.signedIn) return;
      await fetch("/api/collections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collections: next }),
      });
    } catch {
      // The browser copy stays available.
    }
  }

  return (
    <div className="grid gap-4">
      <p className="muted text-sm leading-6">
        Все предметы магазина косметические и уже открыты. Оплата и закрытые позиции не используются.
      </p>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["boards", "Доски"],
            ["pieces", "Фигуры"],
            ["backgrounds", "Фоны"],
            ["themes", "Темы"],
          ] as const
        ).map(([value, label]) => (
          <button key={value} type="button" className={group === value ? "btn btn-primary" : "btn btn-secondary"} onClick={() => setGroup(value)}>
            {label}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Поиск по магазину</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Atlantis, Quantum, луна" />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => {
          const saved = ready && shown[group].includes(item.id);
          return (
            <article key={item.id} className="card p-4">
              <ShopPreview group={group} id={item.id} ready={ready} />
              <h2 className="display mt-3 text-2xl">{item.name}</h2>
              <p className="muted mt-2 text-sm leading-6">{item.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (group === "themes") {
                      void persistAppearance(appearanceFromTheme(item.id));
                      return;
                    }
                    if (group === "boards") {
                      const board = boards.find((entry) => entry.id === item.id);
                      if (!board) return;
                      void persistAppearance({
                        ...appearance,
                        themeId: null,
                        boardId: board.id,
                        colors: { ...appearance.colors, light: board.light, dark: board.dark },
                      });
                      return;
                    }
                    if (group === "pieces") {
                      const pieces = pieceSets.find((entry) => entry.id === item.id);
                      if (!pieces) return;
                      void persistAppearance({
                        ...appearance,
                        themeId: null,
                        pieceSetId: pieces.id,
                        colors: { ...appearance.colors, whitePiece: pieces.white, blackPiece: pieces.black },
                      });
                      return;
                    }
                    void persistAppearance({ ...appearance, themeId: null, backgroundId: item.id, customBackground: null });
                  }}
                >
                  Применить
                </button>
                <button
                  type="button"
                  className={saved ? "btn btn-primary" : "btn btn-secondary"}
                  onClick={() => void saveCollections(toggleCollection(shown, group, item.id))}
                >
                  {saved ? "В коллекции" : "В коллекцию"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function ShopPreview({ group, id, ready }: { group: Group; id: string; ready: boolean }) {
  if (!ready) return <div className="h-24 rounded-2xl bg-[var(--paper)]" />;
  if (group === "pieces") {
    const pieces = pieceSetById(id);
    return (
      <div className="flex h-24 items-center justify-center gap-3 rounded-2xl bg-[#efe6d6]">
        <span className="grid h-16 w-16 place-items-center">
          <PieceMark type="k" color="w" silhouette={pieces.silhouette} fill={pieces.white} />
        </span>
        <span className="grid h-16 w-16 place-items-center">
          <PieceMark type="n" color="b" silhouette={pieces.silhouette} fill={pieces.black} />
        </span>
        <span className="grid h-16 w-16 place-items-center">
          <PieceMark type="q" color="w" silhouette={pieces.silhouette} fill={pieces.white} />
        </span>
      </div>
    );
  }
  if (group === "backgrounds") {
    const url = paintBackground(backgroundById(id).scene, 320, 120);
    return <div className="h-24 rounded-2xl bg-cover bg-center" style={{ backgroundImage: `url(${url})` }} />;
  }
  const board = group === "themes" ? boardById(themeById(id)?.boardId ?? "classic-oak") : boardById(id);
  const pieces = group === "themes" ? pieceSetById(themeById(id)?.pieceSetId ?? "staunton") : null;
  return (
    <div className="grid h-24 grid-cols-8 overflow-hidden rounded-2xl">
      {Array.from({ length: 32 }, (_, index) => {
        const file = index % 8;
        const rank = 4 - Math.floor(index / 8);
        const dark = (file + rank) % 2 === 1;
        const color = dark ? board.dark : board.light;
        const texture = boardTextureUrl(board.pattern, color, file * 8 + rank, 48);
        const showKing = pieces && index === 3;
        return (
          <div
            key={`${file}${rank}`}
            className="grid place-items-center"
            style={{ backgroundColor: color, backgroundImage: texture ? `url(${texture})` : undefined, backgroundSize: "cover" }}
          >
            {showKing ? <PieceMark type="k" color="b" silhouette={pieces.silhouette} fill={pieces.black} /> : null}
          </div>
        );
      })}
    </div>
  );
}
