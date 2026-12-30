import {
  backgroundById,
  boardById,
  cameraPresetById,
  effectById,
  lightingById,
  materialById,
  qualityById,
  soundPackById,
  paletteById,
  pieceSetById,
  themeById,
  type PaletteDef,
} from "@/lib/customize/catalog";

export const APPEARANCE_KEY = "larpchess_appearance_v1";
export const PRESETS_KEY = "larpchess_appearance_presets_v1";

export type AppearanceColors = {
  light: string;
  dark: string;
  whitePiece: string;
  blackPiece: string;
  highlight: string;
  lastMove: string;
  check: string;
  background: string;
  accent: string;
};

export type Appearance = {
  version: 1;
  themeId: string | null;
  boardId: string;
  pieceSetId: string;
  backgroundId: string;
  paletteId: string | null;
  boardMaterialId: string;
  pieceMaterialId: string;
  moveEffectId: string;
  captureEffectId: string;
  checkEffectId: string;
  mateEffectId: string;
  environmentEffectId: string;
  effectIntensity: number;
  lightingId: string;
  cameraPresetId: string;
  cameraTheta: number | null;
  cameraPhi: number | null;
  cameraRadius: number | null;
  qualityId: string;
  soundMuted: boolean;
  soundPackId: string;
  soundMove: number;
  soundCapture: number;
  soundCheck: number;
  soundEnd: number;
  colors: AppearanceColors;
  customBackground: string | null;
  updatedAt: string;
};

export type AppearancePreset = {
  id: string;
  name: string;
  appearance: Appearance;
};

const listeners = new Set<() => void>();

export function defaultAppearance(): Appearance {
  const board = boardById("classic-oak");
  const pieces = pieceSetById("staunton");
  return {
    version: 1,
    themeId: null,
    boardId: board.id,
    pieceSetId: pieces.id,
    backgroundId: "minimal-studio",
    paletteId: null,
    boardMaterialId: "auto",
    pieceMaterialId: "auto",
    moveEffectId: "smooth",
    captureEffectId: "fade",
    checkEffectId: "pulse",
    mateEffectId: "finale",
    environmentEffectId: "env-none",
    effectIntensity: 55,
    lightingId: "studio",
    cameraPresetId: "classic",
    cameraTheta: null,
    cameraPhi: null,
    cameraRadius: null,
    qualityId: "balanced",
    soundMuted: false,
    soundPackId: "wood",
    soundMove: 70,
    soundCapture: 75,
    soundCheck: 80,
    soundEnd: 80,
    colors: {
      light: board.light,
      dark: board.dark,
      whitePiece: pieces.white,
      blackPiece: pieces.black,
      highlight: "#1f6a52",
      lastMove: "#d6b04a",
      check: "#9a4b32",
      background: "#f4f0e6",
      accent: "#1f6a52",
    },
    customBackground: null,
    updatedAt: new Date(0).toISOString(),
  };
}

function clampVolume(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : fallback;
}

function isHex(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

const retiredBoardColors: Record<string, { light: string; dark: string }> = {
  "white-marble": { light: "#f3efe8", dark: "#c5c0b8" },
  glass: { light: "#e7f4f7", dark: "#7eafc0" },
  "minimal-white": { light: "#f7f7f5", dark: "#d5d5d2" },
};

export function parseAppearance(value: unknown): Appearance {
  const fallback = defaultAppearance();
  if (!value || typeof value !== "object") return fallback;
  const raw = value as Partial<Appearance>;
  const board = boardById(typeof raw.boardId === "string" ? raw.boardId : fallback.boardId);
  const pieces = pieceSetById(typeof raw.pieceSetId === "string" ? raw.pieceSetId : fallback.pieceSetId);
  const background = backgroundById(typeof raw.backgroundId === "string" ? raw.backgroundId : fallback.backgroundId);
  const colors = raw.colors ?? fallback.colors;
  const retired = retiredBoardColors[board.id];
  const light = isHex(colors.light) ? colors.light : board.light;
  const dark = isHex(colors.dark) ? colors.dark : board.dark;
  const migrated =
    retired && light.toLowerCase() === retired.light && dark.toLowerCase() === retired.dark
      ? { light: board.light, dark: board.dark }
      : { light, dark };
  return {
    version: 1,
    themeId: typeof raw.themeId === "string" && themeById(raw.themeId) ? raw.themeId : null,
    boardId: board.id,
    pieceSetId: pieces.id,
    backgroundId: background.id,
    paletteId: typeof raw.paletteId === "string" && paletteById(raw.paletteId) ? raw.paletteId : null,
    boardMaterialId: typeof raw.boardMaterialId === "string" ? materialById(raw.boardMaterialId).id : "auto",
    pieceMaterialId: typeof raw.pieceMaterialId === "string" ? materialById(raw.pieceMaterialId).id : "auto",
    moveEffectId: effectById(typeof raw.moveEffectId === "string" ? raw.moveEffectId : fallback.moveEffectId, "move").id,
    captureEffectId: effectById(typeof raw.captureEffectId === "string" ? raw.captureEffectId : fallback.captureEffectId, "capture").id,
    checkEffectId: effectById(typeof raw.checkEffectId === "string" ? raw.checkEffectId : fallback.checkEffectId, "check").id,
    mateEffectId: effectById(typeof raw.mateEffectId === "string" ? raw.mateEffectId : fallback.mateEffectId, "mate").id,
    environmentEffectId: effectById(
      typeof raw.environmentEffectId === "string" ? raw.environmentEffectId : fallback.environmentEffectId,
      "environment",
    ).id,
    effectIntensity:
      typeof raw.effectIntensity === "number" && Number.isFinite(raw.effectIntensity)
        ? Math.max(0, Math.min(100, Math.round(raw.effectIntensity)))
        : fallback.effectIntensity,
    lightingId: lightingById(typeof raw.lightingId === "string" ? raw.lightingId : fallback.lightingId).id,
    cameraPresetId: cameraPresetById(typeof raw.cameraPresetId === "string" ? raw.cameraPresetId : fallback.cameraPresetId).id,
    cameraTheta:
      typeof raw.cameraTheta === "number" && Number.isFinite(raw.cameraTheta)
        ? Math.max(-8, Math.min(8, raw.cameraTheta))
        : null,
    cameraPhi:
      typeof raw.cameraPhi === "number" && Number.isFinite(raw.cameraPhi) ? Math.max(0.28, Math.min(1.22, raw.cameraPhi)) : null,
    cameraRadius:
      typeof raw.cameraRadius === "number" && Number.isFinite(raw.cameraRadius)
        ? Math.max(7.4, Math.min(18.5, raw.cameraRadius))
        : null,
    qualityId: qualityById(typeof raw.qualityId === "string" ? raw.qualityId : fallback.qualityId).id,
    soundMuted: raw.soundMuted === true,
    soundPackId: soundPackById(typeof raw.soundPackId === "string" ? raw.soundPackId : fallback.soundPackId).id,
    soundMove: clampVolume(raw.soundMove, fallback.soundMove),
    soundCapture: clampVolume(raw.soundCapture, fallback.soundCapture),
    soundCheck: clampVolume(raw.soundCheck, fallback.soundCheck),
    soundEnd: clampVolume(raw.soundEnd, fallback.soundEnd),
    colors: {
      light: migrated.light,
      dark: migrated.dark,
      whitePiece: isHex(colors.whitePiece) ? colors.whitePiece : pieces.white,
      blackPiece: isHex(colors.blackPiece) ? colors.blackPiece : pieces.black,
      highlight: isHex(colors.highlight) ? colors.highlight : fallback.colors.highlight,
      lastMove: isHex(colors.lastMove) ? colors.lastMove : fallback.colors.lastMove,
      check: isHex(colors.check) ? colors.check : fallback.colors.check,
      background: isHex(colors.background) ? colors.background : fallback.colors.background,
      accent: isHex(colors.accent) ? colors.accent : fallback.colors.accent,
    },
    customBackground:
      typeof raw.customBackground === "string" &&
      /^data:image\/(png|jpeg|webp);base64,/.test(raw.customBackground) &&
      raw.customBackground.length <= 2_100_000
        ? raw.customBackground
        : null,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : fallback.updatedAt,
  };
}

export function effectIntensityFor(appearance: Appearance) {
  if (appearance.qualityId === "low") return Math.min(appearance.effectIntensity, 28);
  return appearance.effectIntensity;
}

export function appearanceFromTheme(themeId: string): Appearance {
  const theme = themeById(themeId);
  const base = defaultAppearance();
  if (!theme) return base;
  const board = boardById(theme.boardId);
  const pieces = pieceSetById(theme.pieceSetId);
  const palette = paletteById(theme.paletteId);
  return {
    ...base,
    themeId: theme.id,
    boardId: board.id,
    pieceSetId: pieces.id,
    backgroundId: theme.backgroundId,
    paletteId: palette?.id ?? null,
    boardMaterialId: "auto",
    pieceMaterialId: "auto",
    moveEffectId: base.moveEffectId,
    captureEffectId: base.captureEffectId,
    checkEffectId: base.checkEffectId,
    mateEffectId: base.mateEffectId,
    environmentEffectId: base.environmentEffectId,
    effectIntensity: base.effectIntensity,
    colors: palette ? colorsFromPalette(palette) : base.colors,
    customBackground: null,
    updatedAt: new Date().toISOString(),
  };
}

export function colorsFromPalette(palette: PaletteDef): AppearanceColors {
  return {
    light: palette.light,
    dark: palette.dark,
    whitePiece: palette.whitePiece,
    blackPiece: palette.blackPiece,
    highlight: palette.highlight,
    lastMove: palette.lastMove,
    check: palette.check,
    background: palette.background,
    accent: palette.accent,
  };
}

export function subscribeAppearance(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  for (const listener of listeners) listener();
}

let cachedRaw = "";
let cachedAppearance = defaultAppearance();

export function readAppearance(): Appearance {
  if (typeof window === "undefined") return defaultAppearance();
  const raw = window.localStorage.getItem(APPEARANCE_KEY) ?? "";
  if (raw === cachedRaw) return cachedAppearance;
  cachedRaw = raw;
  try {
    cachedAppearance = parseAppearance(JSON.parse(raw || "null"));
  } catch {
    cachedAppearance = defaultAppearance();
  }
  return cachedAppearance;
}

export function writeAppearance(next: Appearance) {
  const saved = { ...parseAppearance(next), updatedAt: new Date().toISOString() };
  const raw = JSON.stringify(saved);
  window.localStorage.setItem(APPEARANCE_KEY, raw);
  cachedRaw = raw;
  cachedAppearance = saved;
  emit();
  return saved;
}

const SERVER_APPEARANCE = defaultAppearance();

export function serverAppearance() {
  return SERVER_APPEARANCE;
}

export function readPresets(): AppearancePreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(PRESETS_KEY) ?? "[]") as AppearancePreset[];
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((item) => item && typeof item.id === "string" && typeof item.name === "string")
      .map((item) => ({ id: item.id, name: item.name.slice(0, 40), appearance: parseAppearance(item.appearance) }));
  } catch {
    return [];
  }
}

export function writePresets(presets: AppearancePreset[]) {
  window.localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  emit();
}
