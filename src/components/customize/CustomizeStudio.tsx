"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { persistAppearance, useAppearance } from "@/components/customize/AppearanceProvider";
import { PieceMark } from "@/components/customize/PieceMark";
import { BoardEffects } from "@/components/chess/BoardEffects";
import {
  appearanceFromTheme,
  colorsFromPalette,
  effectIntensityFor,
  readPresets,
  writePresets,
  type Appearance,
  type AppearancePreset,
} from "@/lib/customize/appearance";
import { playChessSound } from "@/lib/customize/sounds";
import {
  backgroundById,
  backgrounds,
  boardById,
  boards,
  cameraPresets,
  effects,
  lightingPresets,
  materialById,
  materials,
  palettes,
  qualityLevels,
  soundPacks,
  pieceSetById,
  pieceSets,
  themes,
} from "@/lib/customize/catalog";
import { appearanceContrastIssues, suggestedPieceColors } from "@/lib/customize/contrast";
import { boardTextureUrl, paintBackground } from "@/lib/customize/textures";

const START = ["r", "n", "b", "q", "k", "b", "n", "r"] as const;

export function CustomizeStudio() {
  const appearance = useAppearance();
  const [query, setQuery] = useState("");
  const [presetName, setPresetName] = useState("");
  const [presetTick, setPresetTick] = useState(0);
  const [shareNote, setShareNote] = useState("");
  const texturesReady = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const presets = texturesReady ? readPresets() : [];
  const backgroundUrl = !texturesReady
    ? ""
    : appearance.customBackground
      ? appearance.customBackground
      : paintBackground(backgroundById(appearance.backgroundId).scene, 960, 540);
  void presetTick;

  useEffect(() => {
    void fetch("/api/presets", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { signedIn?: boolean; presets?: AppearancePreset[] | null }) => {
        if (!data.signedIn) return;
        if (data.presets) {
          writePresets(data.presets);
          setPresetTick((value) => value + 1);
          return;
        }
        const local = readPresets();
        if (local.length === 0) return;
        void fetch("/api/presets", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ presets: local }),
        });
      })
      .catch(() => undefined);
  }, []);

  async function persistPresetList(next: AppearancePreset[]) {
    writePresets(next);
    setPresetTick((value) => value + 1);
    try {
      const response = await fetch("/api/presets", { cache: "no-store" });
      const data = (await response.json()) as { signedIn?: boolean };
      if (!data.signedIn) return;
      await fetch("/api/presets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presets: next }),
      });
    } catch {
      // The browser copy stays available.
    }
  }

  const issues = appearanceContrastIssues(appearance.colors);
  const board = boardById(appearance.boardId);
  const pieces = pieceSetById(appearance.pieceSetId);

  const needle = query.toLowerCase();
  const filteredBoards = useMemo(
    () => boards.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(needle)),
    [needle],
  );
  const filteredPieces = useMemo(
    () => pieceSets.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(needle)),
    [needle],
  );
  const filteredBackgrounds = useMemo(
    () => backgrounds.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(needle)),
    [needle],
  );

  async function apply(next: Appearance) {
    await persistAppearance(next);
  }

  function updateColors(patch: Partial<Appearance["colors"]>) {
    void apply({ ...appearance, themeId: null, paletteId: null, colors: { ...appearance.colors, ...patch } });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section
        className="overflow-hidden rounded-[28px] border border-[var(--line)] p-4 shadow-[var(--shadow)] lg:sticky lg:top-4 lg:self-start"
        style={{
          backgroundImage: backgroundUrl ? `url(${backgroundUrl})` : undefined,
          backgroundSize: "cover",
          backgroundColor: appearance.colors.background,
        }}
      >
        <div className="relative mx-auto max-w-[520px]">
        <div className="grid grid-cols-8 overflow-hidden rounded-[18px] border border-black/10">
          {Array.from({ length: 64 }, (_, index) => {
            const file = index % 8;
            const rank = 8 - Math.floor(index / 8);
            const dark = (file + rank) % 2 === 1;
            const color = dark ? appearance.colors.dark : appearance.colors.light;
            const texture = texturesReady ? boardTextureUrl(board.pattern, color, file * 8 + rank) : "";
            const back = rank === 8 || rank === 1;
            const pawn = rank === 7 || rank === 2;
            const type = back ? START[file] : pawn ? "p" : null;
            const pieceColor = rank >= 7 ? "b" : "w";
            return (
              <div
                key={`${file}${rank}`}
                className="relative grid aspect-square place-items-center"
                style={{
                  backgroundColor: color,
                  backgroundImage: texture ? `url(${texture})` : undefined,
                  backgroundSize: "cover",
                }}
              >
                {type ? (
                  <PieceMark
                    type={type}
                    color={pieceColor}
                    silhouette={pieces.silhouette}
                    fill={pieceColor === "w" ? appearance.colors.whitePiece : appearance.colors.blackPiece}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
        <BoardEffects
          orientation="white"
          lastMove={null}
          captureSquare={null}
          checkSquare="e8"
          mate={false}
          mateLabel=""
          moveEffectId={appearance.moveEffectId}
          captureEffectId={appearance.captureEffectId}
          checkEffectId={appearance.checkEffectId}
          mateEffectId={appearance.mateEffectId}
          environmentEffectId={appearance.environmentEffectId}
          intensity={effectIntensityFor(appearance)}
          accent={appearance.colors.accent}
        />
        </div>
        <p className="mt-3 mb-16 inline-block rounded-full bg-[var(--paper)] px-3 py-1 text-sm text-[var(--ink)] md:mb-0">
          {board.name} · {pieces.name} · {backgroundById(appearance.backgroundId).name} · {materialById(appearance.boardMaterialId).name}
        </p>
      </section>

      <aside className="grid gap-4">
        <label className="field">
          <span>Поиск</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Mahogany, Gothic, пустыня" />
        </label>

        <section className="card p-4">
          <h2 className="display text-2xl">Готовые темы</h2>
          <div className="mt-3 grid gap-2">
            {themes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={appearance.themeId === theme.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() => void apply(appearanceFromTheme(theme.id))}
              >
                {theme.name}
              </button>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="display text-2xl">Доски</h2>
          <div className="mt-3 grid max-h-56 gap-2 overflow-auto">
            {filteredBoards.map((item) => (
              <button
                key={item.id}
                type="button"
                className={appearance.boardId === item.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() =>
                  void apply({
                    ...appearance,
                    themeId: null,
                    boardId: item.id,
                    colors: { ...appearance.colors, light: item.light, dark: item.dark },
                  })
                }
              >
                {item.name}
              </button>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="display text-2xl">Фигуры</h2>
          <div className="mt-3 grid max-h-56 gap-2 overflow-auto">
            {filteredPieces.map((item) => (
              <button
                key={item.id}
                type="button"
                className={appearance.pieceSetId === item.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() =>
                  void apply({
                    ...appearance,
                    themeId: null,
                    pieceSetId: item.id,
                    colors: { ...appearance.colors, whitePiece: item.white, blackPiece: item.black },
                  })
                }
              >
                {item.name}
              </button>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="display text-2xl">Фоны</h2>
          <div className="mt-3 grid max-h-48 gap-2 overflow-auto">
            {filteredBackgrounds.map((item) => (
              <button
                key={item.id}
                type="button"
                className={appearance.backgroundId === item.id && !appearance.customBackground ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() => void apply({ ...appearance, themeId: null, backgroundId: item.id, customBackground: null })}
              >
                {item.name}
              </button>
            ))}
          </div>
          <label className="mt-3 block text-sm font-bold">
            Свой фон
            <input
              className="mt-2 block w-full text-sm"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file || file.size > 1_500_000) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === "string") {
                    void apply({ ...appearance, customBackground: reader.result });
                  }
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
        </section>

        <section className="card p-4">
          <h2 className="display text-2xl">Материалы</h2>
          <p className="muted mt-2 text-sm">Материал доски</p>
          <div className="mt-2 grid max-h-40 gap-2 overflow-auto">
            {materials.map((item) => (
              <button
                key={`board-${item.id}`}
                type="button"
                className={appearance.boardMaterialId === item.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() => void apply({ ...appearance, themeId: null, boardMaterialId: item.id })}
              >
                {item.name}
              </button>
            ))}
          </div>
          <p className="muted mt-3 text-sm">Материал фигур</p>
          <div className="mt-2 grid max-h-40 gap-2 overflow-auto">
            {materials.map((item) => (
              <button
                key={`piece-${item.id}`}
                type="button"
                className={appearance.pieceMaterialId === item.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() => void apply({ ...appearance, themeId: null, pieceMaterialId: item.id })}
              >
                {item.name}
              </button>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="display text-2xl">Эффекты</h2>
          <label className="field mt-3">
            <span>Сила эффектов: {appearance.effectIntensity}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={appearance.effectIntensity}
              onChange={(event) =>
                void apply({ ...appearance, themeId: null, effectIntensity: Number(event.target.value) })
              }
            />
          </label>
          {(
            [
              ["move", "Ход", "moveEffectId"],
              ["capture", "Взятие", "captureEffectId"],
              ["check", "Шах", "checkEffectId"],
              ["mate", "Мат", "mateEffectId"],
              ["environment", "Среда", "environmentEffectId"],
            ] as const
          ).map(([group, label, key]) => (
            <div key={group} className="mt-3">
              <p className="muted text-sm">{label}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {effects
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={appearance[key] === item.id ? "btn btn-primary" : "btn btn-secondary"}
                      onClick={() => void apply({ ...appearance, themeId: null, [key]: item.id })}
                    >
                      {item.name}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </section>

        <section className="card p-4">
          <h2 className="display text-2xl">Цвета</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {palettes.map((palette) => (
              <button
                key={palette.id}
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  void apply({
                    ...appearance,
                    themeId: null,
                    paletteId: palette.id,
                    colors: colorsFromPalette(palette),
                  })
                }
              >
                {palette.name}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {(
              [
                ["light", "Светлые клетки"],
                ["dark", "Тёмные клетки"],
                ["whitePiece", "Белые фигуры"],
                ["blackPiece", "Чёрные фигуры"],
                ["highlight", "Подсветка ходов"],
                ["lastMove", "Последний ход"],
                ["check", "Шах"],
                ["background", "Фон"],
                ["accent", "Акцент"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="grid gap-1">
                {label}
                <input
                  type="color"
                  value={appearance.colors[key]}
                  onChange={(event) => updateColors({ [key]: event.target.value })}
                />
              </label>
            ))}
          </div>
          {issues.length > 0 ? (
            <div className="mt-3 grid gap-2">
              <p className="text-sm text-[var(--clay)]">
                Фигуры могут сливаться с доской: {issues.map((item) => item.pair).join(", ")}. Можно оставить сочетание или взять более контрастные цвета фигур.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const next = suggestedPieceColors(appearance.colors, pieces.white, pieces.black);
                  void apply({
                    ...appearance,
                    themeId: null,
                    paletteId: null,
                    colors: { ...appearance.colors, ...next },
                  });
                }}
              >
                Подобрать читаемые фигуры
              </button>
            </div>
          ) : (
            <p className="muted mt-3 text-sm">Контраст фигур и клеток достаточный.</p>
          )}
        </section>

        <section className="card p-4">
          <h2 className="display text-2xl">Звук, свет и качество</h2>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={appearance.soundMuted}
              onChange={(event) => void apply({ ...appearance, themeId: null, soundMuted: event.target.checked })}
            />
            Выключить звук
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {soundPacks.map((item) => (
              <button
                key={item.id}
                type="button"
                className={appearance.soundPackId === item.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() => {
                  const next = { ...appearance, themeId: null, soundPackId: item.id };
                  void apply(next);
                  playChessSound("move", next);
                }}
              >
                {item.name}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-secondary mt-2" onClick={() => playChessSound("move", appearance)}>
            Прослушать ход
          </button>
          {(
            [
              ["soundMove", "Ход"],
              ["soundCapture", "Взятие"],
              ["soundCheck", "Шах"],
              ["soundEnd", "Конец партии"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="field mt-2">
              <span>
                {label}: {appearance[key]}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={appearance[key]}
                onChange={(event) => void apply({ ...appearance, themeId: null, [key]: Number(event.target.value) })}
              />
            </label>
          ))}
          <p className="muted mt-3 text-sm">Свет и сохранённая камера применяются на объёмной доске.</p>
          <p className="muted mt-3 text-sm">Свет</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {lightingPresets.map((item) => (
              <button
                key={item.id}
                type="button"
                className={appearance.lightingId === item.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() => void apply({ ...appearance, themeId: null, lightingId: item.id })}
              >
                {item.name}
              </button>
            ))}
          </div>
          <p className="muted mt-3 text-sm">Камера</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {cameraPresets.map((item) => (
              <button
                key={item.id}
                type="button"
                className={appearance.cameraPresetId === item.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() =>
                  void apply({
                    ...appearance,
                    themeId: null,
                    cameraPresetId: item.id,
                    cameraTheta: null,
                    cameraPhi: null,
                    cameraRadius: null,
                  })
                }
              >
                {item.name}
              </button>
            ))}
          </div>
          <p className="muted mt-3 text-sm">Качество</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {qualityLevels.map((item) => (
              <button
                key={item.id}
                type="button"
                className={appearance.qualityId === item.id ? "btn btn-primary" : "btn btn-secondary"}
                onClick={() => void apply({ ...appearance, themeId: null, qualityId: item.id })}
              >
                {item.name}
              </button>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="display text-2xl">Мои комбинации</h2>
          <div className="mt-3 flex gap-2">
            <input
              className="min-h-11 flex-1 rounded-2xl border border-[var(--line)] px-3"
              value={presetName}
              onChange={(event) => setPresetName(event.target.value)}
              placeholder="Название"
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const name = presetName.trim();
                if (!name) return;
                const next = [...readPresets(), { id: crypto.randomUUID(), name, appearance }];
                void persistPresetList(next);
                setPresetName("");
              }}
            >
              Сохранить
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                const blob = new Blob([JSON.stringify(appearance, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "larpchess-appearance.json";
                link.click();
                URL.revokeObjectURL(url);
              }}
            >
              Скачать комбинацию
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                void navigator.clipboard.writeText(JSON.stringify(appearance)).then(
                  () => setShareNote("Комбинация скопирована."),
                  () => setShareNote("Скопировать не удалось."),
                );
              }}
            >
              Скопировать комбинацию
            </button>
            <label className="btn btn-secondary">
              Загрузить комбинацию
              <input
                className="sr-only"
                type="file"
                accept="application/json"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  void file.text().then((text) => {
                    try {
                      void apply(JSON.parse(text) as Appearance);
                      setShareNote("Комбинация загружена.");
                    } catch {
                      setShareNote("Файл комбинации прочитать не удалось.");
                    }
                  });
                }}
              />
            </label>
          </div>
          {shareNote ? <p className="muted mt-2 text-sm">{shareNote}</p> : null}
          <div className="mt-3 grid gap-2">
            {presets.map((preset) => (
              <div key={preset.id} className="flex gap-2">
                <button type="button" className="btn btn-secondary flex-1" onClick={() => void apply(preset.appearance)}>
                  {preset.name}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    const next = [...readPresets(), { id: crypto.randomUUID(), name: `${preset.name} копия`, appearance: preset.appearance }];
                    void persistPresetList(next);
                  }}
                >
                  Дублировать
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    const next = readPresets().filter((item) => item.id !== preset.id);
                    void persistPresetList(next);
                  }}
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
