export type BoardPattern =
  | "oak"
  | "walnut"
  | "ebony"
  | "marble-white"
  | "marble-black"
  | "jade"
  | "gold"
  | "glass"
  | "sakura"
  | "ocean"
  | "scales"
  | "galaxy"
  | "cyber"
  | "neon"
  | "plain";

export type PieceSilhouette =
  | "staunton"
  | "tournament"
  | "imperial"
  | "samurai"
  | "dragon"
  | "crystal"
  | "marble"
  | "cyber"
  | "origami"
  | "minimal";

export type BackgroundScene =
  | "japanese-garden"
  | "sakura"
  | "royal-palace"
  | "medieval-castle"
  | "galaxy"
  | "night-city"
  | "mountains"
  | "ocean"
  | "magic-realm"
  | "minimal-studio";

export type BoardDef = {
  id: string;
  name: string;
  category: string;
  pattern: BoardPattern;
  light: string;
  dark: string;
  frame: string;
  roughness: number;
  metalness: number;
  description: string;
};

export type PieceSetDef = {
  id: string;
  name: string;
  category: string;
  silhouette: PieceSilhouette;
  white: string;
  black: string;
  roughness: number;
  metalness: number;
  description: string;
};

export type BackgroundDef = {
  id: string;
  name: string;
  category: string;
  scene: BackgroundScene;
  description: string;
};

export type PaletteDef = {
  id: string;
  name: string;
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

export type ThemeDef = {
  id: string;
  name: string;
  boardId: string;
  pieceSetId: string;
  backgroundId: string;
  paletteId: string;
  description: string;
};

export const boards: BoardDef[] = [
  { id: "classic-oak", name: "Classic Oak", category: "Дерево", pattern: "oak", light: "#e6c99a", dark: "#8d5a32", frame: "#5c3a22", roughness: 0.62, metalness: 0.04, description: "Светлый дуб с длинным тёплым волокном." },
  { id: "dark-walnut", name: "Dark Walnut", category: "Дерево", pattern: "walnut", light: "#c4a27a", dark: "#5a3424", frame: "#3a2218", roughness: 0.55, metalness: 0.05, description: "Тёмный орех с глубокими волнами волокна." },
  { id: "ebony", name: "Ebony", category: "Дерево", pattern: "ebony", light: "#d8c3a4", dark: "#3a342e", frame: "#161210", roughness: 0.42, metalness: 0.08, description: "Почти чёрное дерево и спокойная кремовая клетка." },
  { id: "white-marble", name: "White Marble", category: "Камень", pattern: "marble-white", light: "#f3efe8", dark: "#8d8880", frame: "#5e5a54", roughness: 0.28, metalness: 0.06, description: "Белый мрамор с серыми прожилками." },
  { id: "black-marble", name: "Black Marble", category: "Камень", pattern: "marble-black", light: "#d9d3cb", dark: "#2c2a2c", frame: "#141416", roughness: 0.24, metalness: 0.1, description: "Чёрный мрамор со светлыми прожилками." },
  { id: "jade", name: "Jade", category: "Камень", pattern: "jade", light: "#d7ead8", dark: "#2f6b52", frame: "#1c4032", roughness: 0.32, metalness: 0.08, description: "Нефрит с мягкими облачными переходами." },
  { id: "gold", name: "Gold", category: "Металл", pattern: "gold", light: "#f0d48a", dark: "#a67c2d", frame: "#6d4e16", roughness: 0.28, metalness: 0.72, description: "Золотые клетки с направленным блеском." },
  { id: "glass", name: "Transparent Glass", category: "Стекло", pattern: "glass", light: "#e7f4f7", dark: "#4e8aa0", frame: "#2f5d6c", roughness: 0.08, metalness: 0.12, description: "Прозрачное стекло с холодным бликом по краю." },
  { id: "sakura", name: "Sakura", category: "Природа", pattern: "sakura", light: "#f8e6ea", dark: "#c97b8d", frame: "#7a4452", roughness: 0.5, metalness: 0.03, description: "Розовые клетки с лепестками сакуры." },
  { id: "ocean", name: "Ocean", category: "Природа", pattern: "ocean", light: "#d5eef2", dark: "#1f6f86", frame: "#134656", roughness: 0.34, metalness: 0.1, description: "Морские волны на светлой и глубокой воде." },
  { id: "dragon-scale", name: "Dragon Scale", category: "Фантастика", pattern: "scales", light: "#e4d3b0", dark: "#6d2f2a", frame: "#3d1c1a", roughness: 0.46, metalness: 0.18, description: "Чешуя дракона на тёмных клетках." },
  { id: "galaxy", name: "Galaxy", category: "Фантастика", pattern: "galaxy", light: "#d9d4f2", dark: "#1b1840", frame: "#0e0c24", roughness: 0.4, metalness: 0.16, description: "Ночное небо со звёздами и туманностью." },
  { id: "cyberpunk", name: "Cyberpunk", category: "Современные", pattern: "cyber", light: "#d5ebe6", dark: "#16343a", frame: "#0c1018", roughness: 0.36, metalness: 0.34, description: "Тёмный металл с бирюзовой сеткой." },
  { id: "neon-grid", name: "Neon Grid", category: "Современные", pattern: "neon", light: "#ece7ff", dark: "#24143d", frame: "#140a24", roughness: 0.3, metalness: 0.22, description: "Неоновая сетка на фиолетовых клетках." },
  { id: "minimal-white", name: "Minimalist White", category: "Современные", pattern: "plain", light: "#f7f7f5", dark: "#8f8f8a", frame: "#5f5f5a", roughness: 0.7, metalness: 0.02, description: "Светлая доска с ясно отделёнными тёмными клетками." },
];

export const pieceSets: PieceSetDef[] = [
  { id: "staunton", name: "Staunton", category: "Классические", silhouette: "staunton", white: "#f4efe4", black: "#2a2420", roughness: 0.32, metalness: 0.04, description: "Классический силуэт с круглой головкой пешки и крестом короля." },
  { id: "tournament-classic", name: "Tournament Classic", category: "Классические", silhouette: "tournament", white: "#f7f1e6", black: "#1d1a18", roughness: 0.3, metalness: 0.05, description: "Более высокие турнирные фигуры с узкой ножкой." },
  { id: "imperial", name: "Imperial", category: "Королевские", silhouette: "imperial", white: "#f6e7c1", black: "#3a2418", roughness: 0.28, metalness: 0.22, description: "Тяжёлые короны, широкие основания и парадный конь." },
  { id: "samurai", name: "Samurai", category: "Японские", silhouette: "samurai", white: "#f3ead7", black: "#241c18", roughness: 0.38, metalness: 0.12, description: "Доспешные воротники, шлем короля и конь с гребнем." },
  { id: "dragon", name: "Dragon", category: "Фэнтези", silhouette: "dragon", white: "#f0e2c8", black: "#2c1814", roughness: 0.4, metalness: 0.16, description: "Рога, чешуйчатые пояса и конь с драконьей головой." },
  { id: "crystal", name: "Crystal", category: "Материалы", silhouette: "crystal", white: "#eef7fb", black: "#243044", roughness: 0.08, metalness: 0.18, description: "Гранёные кристаллические фигуры с острыми коронами." },
  { id: "marble", name: "Marble", category: "Материалы", silhouette: "marble", white: "#f4f1ea", black: "#3a3a3c", roughness: 0.26, metalness: 0.06, description: "Тяжёлые округлые формы полированного камня." },
  { id: "cyberpunk", name: "Cyberpunk", category: "Футуристические", silhouette: "cyber", white: "#f4fffc", black: "#3d6568", roughness: 0.24, metalness: 0.55, description: "Шестигранные основания, антенна короля и угловатый конь." },
  { id: "origami", name: "Origami", category: "Художественные", silhouette: "origami", white: "#fbf6ee", black: "#2b2724", roughness: 0.62, metalness: 0.02, description: "Сложенные бумажные грани, фигуры остаются узнаваемыми." },
  { id: "minimalist", name: "Minimalist", category: "Художественные", silhouette: "minimal", white: "#f8f6f2", black: "#222426", roughness: 0.48, metalness: 0.04, description: "Простые цилиндры и сферы с ясным силуэтом каждой фигуры." },
];

export const backgrounds: BackgroundDef[] = [
  { id: "japanese-garden", name: "Японский сад", category: "Япония", scene: "japanese-garden", description: "Камни, мох и спокойная вода." },
  { id: "sakura", name: "Сакура", category: "Япония", scene: "sakura", description: "Цветущие ветви над светлым садом." },
  { id: "royal-palace", name: "Королевский дворец", category: "Интерьер", scene: "royal-palace", description: "Тёплый зал с колоннами и золотым светом." },
  { id: "medieval-castle", name: "Средневековый замок", category: "Интерьер", scene: "medieval-castle", description: "Каменный двор и башни в сумерках." },
  { id: "galaxy", name: "Галактика", category: "Космос", scene: "galaxy", description: "Глубокое небо и спираль звёзд." },
  { id: "night-city", name: "Ночной город", category: "Город", scene: "night-city", description: "Огни высоток и мокрый асфальт." },
  { id: "mountains", name: "Горы", category: "Природа", scene: "mountains", description: "Хребты в утренней дымке." },
  { id: "ocean", name: "Океан", category: "Природа", scene: "ocean", description: "Горизонт и спокойные волны." },
  { id: "magic-realm", name: "Магический мир", category: "Фантастика", scene: "magic-realm", description: "Светящиеся арки и ночной лес." },
  { id: "minimal-studio", name: "Минималистичная студия", category: "Студия", scene: "minimal-studio", description: "Мягкий светлый фон без лишних деталей." },
];

export const palettes: PaletteDef[] = [
  { id: "sakura-pink", name: "Sakura Pink", light: "#f8e6ea", dark: "#c97b8d", whitePiece: "#fff7f4", blackPiece: "#5a3040", highlight: "#f2c14e", lastMove: "#e7b7c2", check: "#b55238", background: "#f7eef1", accent: "#a34d68" },
  { id: "midnight-blue", name: "Midnight Blue", light: "#d5deee", dark: "#243656", whitePiece: "#f4f7fb", blackPiece: "#7f92b8", highlight: "#7eb6ff", lastMove: "#8aa4d6", check: "#d4654a", background: "#e7edf6", accent: "#243656" },
  { id: "emerald-green", name: "Emerald Green", light: "#e5f0e4", dark: "#2f6b52", whitePiece: "#f7fbf6", blackPiece: "#1a2c24", highlight: "#d6b04a", lastMove: "#b7d7c4", check: "#9a4b32", background: "#eef5ef", accent: "#1f6a52" },
  { id: "royal-purple", name: "Royal Purple", light: "#efe6f6", dark: "#5a3d78", whitePiece: "#fbf7ff", blackPiece: "#24182e", highlight: "#e0b84a", lastMove: "#cbb6de", check: "#a34858", background: "#f4eef8", accent: "#5a3d78" },
  { id: "champagne-gold", name: "Champagne Gold", light: "#f6edd8", dark: "#b08948", whitePiece: "#fffaf0", blackPiece: "#3a2c18", highlight: "#f0d48a", lastMove: "#e4cf9a", check: "#9a4b32", background: "#f8f3e8", accent: "#8a6730" },
  { id: "rose-gold", name: "Rose Gold", light: "#f8ebe6", dark: "#b76e79", whitePiece: "#fff8f6", blackPiece: "#4a3034", highlight: "#f0c2b0", lastMove: "#e7c4bc", check: "#9a4b32", background: "#faf3f1", accent: "#a45d68" },
  { id: "arctic-blue", name: "Arctic Blue", light: "#eef6f8", dark: "#7aa7b8", whitePiece: "#ffffff", blackPiece: "#24343c", highlight: "#8fd0e0", lastMove: "#c5e4ec", check: "#c45c4a", background: "#f4fafb", accent: "#3d7384" },
  { id: "blood-red", name: "Blood Red", light: "#f6e4de", dark: "#7a3030", whitePiece: "#fff8f4", blackPiece: "#2a1414", highlight: "#e0b84a", lastMove: "#e2b2a8", check: "#6d1f1f", background: "#f8f1ee", accent: "#7a3030" },
  { id: "ivory", name: "Ivory", light: "#f7f1e4", dark: "#b08958", whitePiece: "#fffdf8", blackPiece: "#3d3830", highlight: "#d6b04a", lastMove: "#e7d7b4", check: "#9a4b32", background: "#fbf8f2", accent: "#6d5a3a" },
  { id: "obsidian-black", name: "Obsidian Black", light: "#d9d6d2", dark: "#3a3a3e", whitePiece: "#f4f1ea", blackPiece: "#161618", highlight: "#d6b04a", lastMove: "#8d8a86", check: "#c45c4a", background: "#eceae6", accent: "#2a2a2c" },
  { id: "pearl-white", name: "Pearl White", light: "#e7e3db", dark: "#a9a49b", whitePiece: "#ffffff", blackPiece: "#3a3a3c", highlight: "#c9b27a", lastMove: "#ece6da", check: "#b55238", background: "#f7f6f3", accent: "#6d6a64" },
  { id: "lavender", name: "Lavender", light: "#f3eef8", dark: "#8d7eae", whitePiece: "#fffcff", blackPiece: "#322c40", highlight: "#d7c48a", lastMove: "#ddd4ea", check: "#a34858", background: "#f7f4fb", accent: "#6d5f8c" },
  { id: "ocean-turquoise", name: "Ocean Turquoise", light: "#e5f6f4", dark: "#2a8a86", whitePiece: "#f7fffe", blackPiece: "#163432", highlight: "#f0d48a", lastMove: "#b7e0dc", check: "#c45c4a", background: "#f2fbfa", accent: "#1f6d6a" },
  { id: "sunset-orange", name: "Sunset Orange", light: "#f8eadc", dark: "#c56a3a", whitePiece: "#fffaf4", blackPiece: "#3c2418", highlight: "#f0d48a", lastMove: "#efc7a4", check: "#8d3424", background: "#fbf4ee", accent: "#a4532c" },
  { id: "forest-green", name: "Forest Green", light: "#e7efe4", dark: "#3f5d3a", whitePiece: "#f8fbf6", blackPiece: "#1c261a", highlight: "#d6b04a", lastMove: "#c5d7bc", check: "#9a4b32", background: "#f3f7f1", accent: "#3f5d3a" },
  { id: "cosmic-violet", name: "Cosmic Violet", light: "#ece8f8", dark: "#3a2d6b", whitePiece: "#faf8ff", blackPiece: "#9d93d0", highlight: "#9d8cff", lastMove: "#c9c0ea", check: "#d4654a", background: "#f4f2fb", accent: "#3a2d6b" },
  { id: "silver-mist", name: "Silver Mist", light: "#f2f3f4", dark: "#9aa3aa", whitePiece: "#ffffff", blackPiece: "#2c3236", highlight: "#d6b04a", lastMove: "#d5dbe0", check: "#b55238", background: "#f6f7f8", accent: "#5c676e" },
  { id: "burgundy", name: "Burgundy", light: "#f6e8e6", dark: "#6e3040", whitePiece: "#fff8f6", blackPiece: "#2a161c", highlight: "#e0b84a", lastMove: "#e2c0c4", check: "#8d2430", background: "#faf3f2", accent: "#6e3040" },
  { id: "pastel-dream", name: "Pastel Dream", light: "#f8f1ea", dark: "#c49aaf", whitePiece: "#fffdfb", blackPiece: "#4a4450", highlight: "#f0d48a", lastMove: "#efe0ea", check: "#c46a78", background: "#fbf8f6", accent: "#8d6f86" },
  { id: "neon-cyber", name: "Neon Cyber", light: "#d5ebe6", dark: "#16343a", whitePiece: "#f4fffc", blackPiece: "#3d6568", highlight: "#3dffe0", lastMove: "#7ad7cc", check: "#ff5d8f", background: "#eef8f6", accent: "#0f8f84" },
];

export const themes: ThemeDef[] = [
  { id: "sakura-dream", name: "Sakura Dream", boardId: "sakura", pieceSetId: "samurai", backgroundId: "sakura", paletteId: "sakura-pink", description: "Сакура, самурайские фигуры и розовый сад." },
  { id: "royal-emperor", name: "Royal Emperor", boardId: "gold", pieceSetId: "imperial", backgroundId: "royal-palace", paletteId: "champagne-gold", description: "Золотая доска, императорские фигуры и дворцовый зал." },
  { id: "black-gold", name: "Black & Gold", boardId: "ebony", pieceSetId: "imperial", backgroundId: "royal-palace", paletteId: "obsidian-black", description: "Чёрное дерево, парадные фигуры и тёплый дворец." },
  { id: "cyberpunk-night", name: "Cyberpunk Night", boardId: "cyberpunk", pieceSetId: "cyberpunk", backgroundId: "night-city", paletteId: "neon-cyber", description: "Неоновая доска, киберфигуры и ночной город." },
  { id: "crystal-palace", name: "Crystal Palace", boardId: "glass", pieceSetId: "crystal", backgroundId: "minimal-studio", paletteId: "arctic-blue", description: "Стеклянная доска и гранёные кристаллические фигуры." },
];

export const pieceTypes = ["k", "q", "r", "b", "n", "p"] as const;

export function boardById(id: string) {
  return boards.find((item) => item.id === id) ?? boards[0];
}

export function pieceSetById(id: string) {
  return pieceSets.find((item) => item.id === id) ?? pieceSets[0];
}

export function backgroundById(id: string) {
  return backgrounds.find((item) => item.id === id) ?? backgrounds[0];
}

export function paletteById(id: string) {
  return palettes.find((item) => item.id === id) ?? null;
}

export function themeById(id: string) {
  return themes.find((item) => item.id === id) ?? null;
}
