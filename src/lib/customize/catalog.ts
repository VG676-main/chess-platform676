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
  | "plain"
  | "mahogany"
  | "bamboo"
  | "cherry"
  | "smoked"
  | "marble-green"
  | "onyx"
  | "obsidian"
  | "malachite"
  | "lapis"
  | "amethyst"
  | "rose-gold"
  | "copper"
  | "steel"
  | "brass"
  | "frost"
  | "sapphire"
  | "autumn"
  | "ice"
  | "moss"
  | "rune"
  | "rosewood"
  | "olive"
  | "sandal"
  | "maple"
  | "luxury-walnut"
  | "marble-pink"
  | "marble-blue"
  | "marble-red"
  | "granite"
  | "travertine"
  | "rose-quartz"
  | "silver"
  | "bronze"
  | "chrome"
  | "emerald-glass"
  | "ruby-glass"
  | "crystal-board"
  | "coral"
  | "snow"
  | "sand"
  | "nebula-board"
  | "infernal"
  | "celestial"
  | "plain-black"
  | "rustic"
  | "vintage-wood"
  | "blackwood"
  | "quartz"
  | "polished"
  | "platinum"
  | "titanium"
  | "black-steel"
  | "iridescent"
  | "smoked-glass"
  | "holo-glass"
  | "blossom"
  | "flowers"
  | "bamboo-garden"
  | "mountain-stone"
  | "tropical-wood"
  | "midnight-garden"
  | "dark-magic"
  | "cosmic-energy"
  | "divine"
  | "enchanted"
  | "frozen-kingdom"
  | "atlantis"
  | "portal"
  | "abstract-art"
  | "matrix";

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
  | "minimal"
  | "modern"
  | "royal"
  | "byzantine"
  | "shogun"
  | "chinese"
  | "darkfantasy"
  | "angel"
  | "gothic"
  | "jade-piece"
  | "ice-piece"
  | "porcelain"
  | "holo"
  | "robotic"
  | "geometric"
  | "floral"
  | "vintage"
  | "luxury"
  | "renaissance"
  | "medieval"
  | "zen"
  | "elf"
  | "dwarven"
  | "necromancer"
  | "demon"
  | "diamond"
  | "pearl"
  | "obsidian-piece"
  | "neon-piece"
  | "plasma"
  | "royal-classic"
  | "minimal-classic"
  | "royal-silver"
  | "royal-black"
  | "japanese"
  | "sakura-piece"
  | "dynasty"
  | "lightfantasy"
  | "mythology"
  | "magic-piece"
  | "glass-piece"
  | "gold-piece"
  | "ceramic"
  | "black-metal"
  | "scifi"
  | "mechanical"
  | "quantum"
  | "paper"
  | "sculptural"
  | "organic"
  | "liquid";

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
  | "minimal-studio"
  | "temple"
  | "library"
  | "modern-interior"
  | "dark-hall"
  | "space-station"
  | "nebula"
  | "cyber-street"
  | "forest"
  | "underwater"
  | "ice-cave"
  | "desert"
  | "tropics"
  | "abstract"
  | "architecture"
  | "bamboo-grove"
  | "tea-house"
  | "throne-room"
  | "dungeon"
  | "moon"
  | "asteroid"
  | "rainy-street"
  | "harbor"
  | "volcano"
  | "meadow"
  | "waterfall"
  | "lavender"
  | "northern-lights"
  | "canyon"
  | "haunted-manor"
  | "crystal-cavern"
  | "sky-islands"
  | "clocktower"
  | "rain-window"
  | "marble-hall"
  | "lantern-festival"
  | "observatory"
  | "workshop"
  | "twilight-lake"
  | "coral-garden"
  | "artwork";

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

export type MaterialDef = {
  id: string;
  name: string;
  roughness: number | null;
  metalness: number | null;
  opacity: number;
  emissive: string;
  clearcoat: number;
  description: string;
};

export type EffectDef = {
  id: string;
  name: string;
  group: "move" | "capture" | "check" | "mate" | "environment";
  description: string;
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
  { id: "mahogany", name: "Mahogany", category: "Дерево", pattern: "mahogany", light: "#e2b48a", dark: "#7a3b28", frame: "#4a2218", roughness: 0.48, metalness: 0.05, description: "Красное дерево с плотным коротким волокном." },
  { id: "bamboo", name: "Bamboo", category: "Дерево", pattern: "bamboo", light: "#efe3b8", dark: "#6d7a38", frame: "#4a5424", roughness: 0.58, metalness: 0.03, description: "Светлые стебли бамбука с поперечными узлами." },
  { id: "cherry-wood", name: "Cherry Wood", category: "Дерево", pattern: "cherry", light: "#f0d2c4", dark: "#8d4a3c", frame: "#5a2e26", roughness: 0.46, metalness: 0.04, description: "Тёплая вишня с мелкими порами." },
  { id: "smoked-oak", name: "Smoked Oak", category: "Дерево", pattern: "smoked", light: "#d5c4ae", dark: "#3f3832", frame: "#221e1a", roughness: 0.64, metalness: 0.04, description: "Копчёный дуб с тёмными трещинами волокна." },
  { id: "green-marble", name: "Green Marble", category: "Камень", pattern: "marble-green", light: "#e4efe4", dark: "#2f6a48", frame: "#1c4030", roughness: 0.26, metalness: 0.06, description: "Зелёный мрамор с молочными прожилками." },
  { id: "onyx", name: "Onyx", category: "Камень", pattern: "onyx", light: "#e7e1d6", dark: "#2c2a28", frame: "#161412", roughness: 0.18, metalness: 0.12, description: "Оникс с горизонтальными слоями." },
  { id: "obsidian", name: "Obsidian", category: "Камень", pattern: "obsidian", light: "#d5d0cc", dark: "#1c1a1e", frame: "#0e0c10", roughness: 0.12, metalness: 0.22, description: "Вулканическое стекло с острыми бликами." },
  { id: "malachite", name: "Malachite", category: "Камень", pattern: "malachite", light: "#dcefe4", dark: "#1f6b4a", frame: "#123828", roughness: 0.3, metalness: 0.08, description: "Малахит с кольцевыми полосами." },
  { id: "lapis", name: "Lapis Lazuli", category: "Камень", pattern: "lapis", light: "#d9e2f4", dark: "#1d3470", frame: "#101c40", roughness: 0.28, metalness: 0.1, description: "Лазурит с золотыми крапинами." },
  { id: "amethyst", name: "Amethyst", category: "Камень", pattern: "amethyst", light: "#efe4f6", dark: "#5a3a78", frame: "#342248", roughness: 0.22, metalness: 0.14, description: "Аметист с кристаллическими гранями." },
  { id: "rose-gold", name: "Rose Gold", category: "Металл", pattern: "rose-gold", light: "#f6e0d8", dark: "#a86a62", frame: "#6a3e3a", roughness: 0.26, metalness: 0.7, description: "Розовое золото с мягким тёплым блеском." },
  { id: "copper", name: "Copper", category: "Металл", pattern: "copper", light: "#f0d2b4", dark: "#8a4a2c", frame: "#5a2e1a", roughness: 0.34, metalness: 0.66, description: "Медь с пятнами патины." },
  { id: "brushed-steel", name: "Brushed Steel", category: "Металл", pattern: "steel", light: "#e6eaee", dark: "#4e565c", frame: "#2c3236", roughness: 0.32, metalness: 0.78, description: "Шлифованная сталь с горизонтальным следом." },
  { id: "antique-brass", name: "Antique Brass", category: "Металл", pattern: "brass", light: "#efe0b4", dark: "#7a6230", frame: "#4a3a1c", roughness: 0.4, metalness: 0.62, description: "Состаренная латунь с тёмными пятнами." },
  { id: "frosted-glass", name: "Frosted Glass", category: "Стекло", pattern: "frost", light: "#f4f8fa", dark: "#5d7c8a", frame: "#3a5560", roughness: 0.42, metalness: 0.08, description: "Матовое стекло с рассеянным светом." },
  { id: "sapphire-glass", name: "Sapphire Glass", category: "Стекло", pattern: "sapphire", light: "#dceaf8", dark: "#1e4f86", frame: "#123054", roughness: 0.08, metalness: 0.16, description: "Сапфировое стекло с глубоким синим бликом." },
  { id: "autumn-leaves", name: "Autumn Leaves", category: "Природа", pattern: "autumn", light: "#f6e2c4", dark: "#8a4a28", frame: "#5a3018", roughness: 0.52, metalness: 0.03, description: "Осенние листья на тёплой земле." },
  { id: "frozen-lake", name: "Frozen Lake", category: "Природа", pattern: "ice", light: "#e8f4f8", dark: "#3d6d84", frame: "#244858", roughness: 0.16, metalness: 0.1, description: "Лёд с тонкими трещинами." },
  { id: "forest-moss", name: "Forest Moss", category: "Природа", pattern: "moss", light: "#e4edd8", dark: "#3d5a34", frame: "#243820", roughness: 0.72, metalness: 0.02, description: "Мох и мягкие лесные пятна." },
  { id: "ancient-rune", name: "Ancient Rune", category: "Фантастика", pattern: "rune", light: "#e6dcc8", dark: "#3e3458", frame: "#241e34", roughness: 0.44, metalness: 0.12, description: "Камень с вырезанными рунами." },
  { id: "rosewood", name: "Rosewood", category: "Дерево", pattern: "rosewood", light: "#e4b7a4", dark: "#7a3a42", frame: "#4a2228", roughness: 0.42, metalness: 0.05, description: "Палисандр с розово-коричневыми полосами." },
  { id: "olive-wood", name: "Olive Wood", category: "Дерево", pattern: "olive", light: "#e6d3a4", dark: "#6d5a32", frame: "#43371e", roughness: 0.56, metalness: 0.03, description: "Олива с завитками и тёмными глазками." },
  { id: "sandalwood", name: "Sandalwood", category: "Дерево", pattern: "sandal", light: "#f0dfc0", dark: "#8a6840", frame: "#5a4226", roughness: 0.5, metalness: 0.03, description: "Сандал с тонким спокойным волокном." },
  { id: "natural-maple", name: "Natural Maple", category: "Дерево", pattern: "maple", light: "#f3e2c4", dark: "#b08958", frame: "#6d5434", roughness: 0.4, metalness: 0.04, description: "Светлый клён с птичьим глазком." },
  { id: "luxury-walnut", name: "Luxury Walnut", category: "Дерево", pattern: "luxury-walnut", light: "#d7b48a", dark: "#4a2e20", frame: "#2a1a12", roughness: 0.38, metalness: 0.06, description: "Глубокий орех с широкими волнами." },
  { id: "pink-marble", name: "Pink Marble", category: "Камень", pattern: "marble-pink", light: "#f8e6ea", dark: "#a45d6c", frame: "#6a3844", roughness: 0.24, metalness: 0.06, description: "Розовый мрамор с белыми прожилками." },
  { id: "blue-marble", name: "Blue Marble", category: "Камень", pattern: "marble-blue", light: "#e4eef8", dark: "#3d6288", frame: "#243c58", roughness: 0.24, metalness: 0.06, description: "Голубой мрамор с холодными прожилками." },
  { id: "red-marble", name: "Red Marble", category: "Камень", pattern: "marble-red", light: "#f6e4de", dark: "#8a3434", frame: "#541e1e", roughness: 0.24, metalness: 0.06, description: "Красный мрамор с тёмными жилами." },
  { id: "granite", name: "Granite", category: "Камень", pattern: "granite", light: "#e4e2de", dark: "#4a4c50", frame: "#2c2e32", roughness: 0.62, metalness: 0.04, description: "Гранит с каменной крошкой." },
  { id: "travertine", name: "Travertine", category: "Камень", pattern: "travertine", light: "#f3ead8", dark: "#8d7354", frame: "#5a4630", roughness: 0.58, metalness: 0.03, description: "Травертин с пористыми полосами." },
  { id: "rose-quartz", name: "Rose Quartz", category: "Камень", pattern: "rose-quartz", light: "#f8e8ee", dark: "#a56d82", frame: "#6a4454", roughness: 0.2, metalness: 0.1, description: "Розовый кварц с мягкими гранями." },
  { id: "silver", name: "Silver", category: "Металл", pattern: "silver", light: "#f2f4f6", dark: "#6d757c", frame: "#3e454a", roughness: 0.22, metalness: 0.82, description: "Серебро с холодным продольным блеском." },
  { id: "bronze", name: "Bronze", category: "Металл", pattern: "bronze", light: "#efd2a4", dark: "#7a5228", frame: "#4a3016", roughness: 0.34, metalness: 0.7, description: "Бронза с тёплыми потёртостями." },
  { id: "chrome", name: "Chrome", category: "Металл", pattern: "chrome", light: "#f7f9fb", dark: "#5c666e", frame: "#2e353a", roughness: 0.08, metalness: 0.92, description: "Хром с резким зеркальным бликом." },
  { id: "emerald-glass", name: "Emerald Glass", category: "Стекло", pattern: "emerald-glass", light: "#e5f6ee", dark: "#1f6b52", frame: "#123c30", roughness: 0.08, metalness: 0.14, description: "Изумрудное стекло с зелёным бликом." },
  { id: "ruby-glass", name: "Ruby Glass", category: "Стекло", pattern: "ruby-glass", light: "#f8e8ea", dark: "#8a2438", frame: "#541420", roughness: 0.08, metalness: 0.14, description: "Рубиновое стекло с глубоким красным светом." },
  { id: "crystal-board", name: "Crystal", category: "Стекло", pattern: "crystal-board", light: "#f4f8fc", dark: "#6a7f96", frame: "#3c4c5c", roughness: 0.1, metalness: 0.16, description: "Хрустальные грани на прозрачных клетках." },
  { id: "coral-reef", name: "Coral Reef", category: "Природа", pattern: "coral", light: "#f8e6dc", dark: "#c45c4a", frame: "#7a342c", roughness: 0.46, metalness: 0.04, description: "Кораллы и тёплая рифовая вода." },
  { id: "snowfall", name: "Snowfall", category: "Природа", pattern: "snow", light: "#f7fbfe", dark: "#6d8494", frame: "#3e5460", roughness: 0.5, metalness: 0.04, description: "Снежные хлопья на холодных клетках." },
  { id: "desert-sand", name: "Desert Sand", category: "Природа", pattern: "sand", light: "#f6e2b8", dark: "#b07a3c", frame: "#6d4a22", roughness: 0.7, metalness: 0.02, description: "Песчаные волны и тёплая пыль." },
  { id: "nebula-board", name: "Nebula", category: "Фантастика", pattern: "nebula-board", light: "#ece4f8", dark: "#3a2460", frame: "#201438", roughness: 0.36, metalness: 0.14, description: "Облака туманности на ночных клетках." },
  { id: "infernal", name: "Infernal", category: "Фантастика", pattern: "infernal", light: "#f0d2b4", dark: "#6a2418", frame: "#3a120c", roughness: 0.4, metalness: 0.16, description: "Трещины жара и тлеющие угли." },
  { id: "celestial", name: "Celestial", category: "Фантастика", pattern: "celestial", light: "#eef2fb", dark: "#243868", frame: "#142040", roughness: 0.3, metalness: 0.12, description: "Созвездия и тонкие небесные линии." },
  { id: "minimal-black", name: "Minimalist Black", category: "Современные", pattern: "plain-black", light: "#d8d6d2", dark: "#2a2a2c", frame: "#141416", roughness: 0.55, metalness: 0.04, description: "Тёмная доска без рисунка." },
  { id: "digital-matrix", name: "Digital Matrix", category: "Современные", pattern: "matrix", light: "#dff3e6", dark: "#163828", frame: "#0c2018", roughness: 0.34, metalness: 0.2, description: "Зелёные цифровые столбцы." },
  { id: "rustic-wood", name: "Rustic Wood", category: "Дерево", pattern: "rustic", light: "#e4c49a", dark: "#6d4a30", frame: "#43301e", roughness: 0.68, metalness: 0.03, description: "Грубое дерево с широкими трещинами." },
  { id: "vintage-wood", name: "Vintage Wood", category: "Дерево", pattern: "vintage-wood", light: "#dcc4a0", dark: "#5c4030", frame: "#342418", roughness: 0.6, metalness: 0.04, description: "Состаренное дерево с потёртыми полосами." },
  { id: "blackwood", name: "Blackwood", category: "Дерево", pattern: "blackwood", light: "#d2c2aa", dark: "#2c2622", frame: "#141210", roughness: 0.4, metalness: 0.08, description: "Почти чёрная древесина с тонким волокном." },
  { id: "quartz", name: "Quartz", category: "Камень", pattern: "quartz", light: "#f4f1ea", dark: "#7d746c", frame: "#4a453f", roughness: 0.22, metalness: 0.1, description: "Кварц с молочными кристаллами." },
  { id: "polished-stone", name: "Polished Stone", category: "Камень", pattern: "polished", light: "#e8e4dc", dark: "#5c5854", frame: "#343230", roughness: 0.16, metalness: 0.08, description: "Полированный камень с мягким бликом." },
  { id: "platinum", name: "Platinum", category: "Металл", pattern: "platinum", light: "#f4f6f8", dark: "#6a7178", frame: "#3c4248", roughness: 0.18, metalness: 0.86, description: "Платина с холодным ровным блеском." },
  { id: "titanium", name: "Titanium", category: "Металл", pattern: "titanium", light: "#e6eaee", dark: "#4a5560", frame: "#2a323a", roughness: 0.28, metalness: 0.74, description: "Титан с матовым металлическим следом." },
  { id: "black-steel", name: "Black Steel", category: "Металл", pattern: "black-steel", light: "#d5d8dc", dark: "#2a2e32", frame: "#121416", roughness: 0.3, metalness: 0.7, description: "Чёрная сталь с редкими царапинами." },
  { id: "iridescent-glass", name: "Iridescent Glass", category: "Стекло", pattern: "iridescent", light: "#f4eef8", dark: "#5a6f96", frame: "#34445c", roughness: 0.1, metalness: 0.18, description: "Переливающееся стекло с цветным краем." },
  { id: "smoked-glass", name: "Smoked Glass", category: "Стекло", pattern: "smoked-glass", light: "#e8ecee", dark: "#4a5560", frame: "#2a3238", roughness: 0.2, metalness: 0.12, description: "Дымчатое стекло с приглушённым бликом." },
  { id: "holographic-glass", name: "Holographic Glass", category: "Стекло", pattern: "holo-glass", light: "#eef8ff", dark: "#3d6f8a", frame: "#244858", roughness: 0.08, metalness: 0.2, description: "Голографическое стекло со световыми полосами." },
  { id: "cherry-blossom-board", name: "Cherry Blossom", category: "Природа", pattern: "blossom", light: "#fbe8ee", dark: "#c46d82", frame: "#7a4050", roughness: 0.48, metalness: 0.03, description: "Лепестки вишни на тёплых клетках." },
  { id: "flower-garden", name: "Flower Garden", category: "Природа", pattern: "flowers", light: "#f6e7d4", dark: "#6d8a48", frame: "#3e5428", roughness: 0.55, metalness: 0.02, description: "Садовые цветы и зелёные листья." },
  { id: "bamboo-garden", name: "Bamboo Garden", category: "Природа", pattern: "bamboo-garden", light: "#efe6c4", dark: "#4f6d3c", frame: "#2c4022", roughness: 0.58, metalness: 0.03, description: "Бамбуковая роща на садовых клетках." },
  { id: "mountain-stone", name: "Mountain Stone", category: "Природа", pattern: "mountain-stone", light: "#e4ddd2", dark: "#5c564e", frame: "#34302c", roughness: 0.66, metalness: 0.04, description: "Горный камень с грубой крошкой." },
  { id: "tropical-wood", name: "Tropical Wood", category: "Природа", pattern: "tropical-wood", light: "#efd2a0", dark: "#6a4a28", frame: "#3e2a16", roughness: 0.5, metalness: 0.04, description: "Тропическое дерево с широким волокном." },
  { id: "midnight-garden", name: "Midnight Garden", category: "Природа", pattern: "midnight-garden", light: "#d9e2ea", dark: "#243848", frame: "#142430", roughness: 0.42, metalness: 0.08, description: "Ночной сад и холодные листья." },
  { id: "dark-magic", name: "Dark Magic", category: "Фантастика", pattern: "dark-magic", light: "#e6dcf0", dark: "#3a2458", frame: "#201434", roughness: 0.36, metalness: 0.16, description: "Тёмная магия и фиолетовые знаки." },
  { id: "cosmic-energy", name: "Cosmic Energy", category: "Фантастика", pattern: "cosmic-energy", light: "#e8e4fb", dark: "#2a2468", frame: "#161440", roughness: 0.28, metalness: 0.2, description: "Космическая энергия и световые дуги." },
  { id: "divine-light", name: "Divine Light", category: "Фантастика", pattern: "divine", light: "#fbf6e8", dark: "#b8923f", frame: "#7a6230", roughness: 0.24, metalness: 0.14, description: "Мягкий свет и золотые лучи." },
  { id: "enchanted-forest", name: "Enchanted Forest", category: "Фантастика", pattern: "enchanted", light: "#e4f0dc", dark: "#2f5a40", frame: "#1a3426", roughness: 0.5, metalness: 0.06, description: "Зачарованный лес со светящимися точками." },
  { id: "frozen-kingdom", name: "Frozen Kingdom", category: "Фантастика", pattern: "frozen-kingdom", light: "#eef6fb", dark: "#3d6480", frame: "#244458", roughness: 0.18, metalness: 0.12, description: "Ледяное королевство с кристаллами." },
  { id: "atlantis", name: "Atlantis", category: "Фантастика", pattern: "atlantis", light: "#dceff2", dark: "#1f6a78", frame: "#124650", roughness: 0.26, metalness: 0.12, description: "Затонувший город и бирюзовая вода." },
  { id: "magic-portal", name: "Magic Portal", category: "Фантастика", pattern: "portal", light: "#efe6fb", dark: "#4a2f78", frame: "#2a1a48", roughness: 0.22, metalness: 0.18, description: "Портал и кольца света." },
  { id: "abstract-art", name: "Abstract Art", category: "Современные", pattern: "abstract-art", light: "#f6efe6", dark: "#6a4e62", frame: "#3e2c38", roughness: 0.4, metalness: 0.06, description: "Крупные цветовые пятна без повтора клеток." },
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
  { id: "modern-classic", name: "Modern Classic", category: "Классические", silhouette: "modern", white: "#f6f1e8", black: "#24201c", roughness: 0.28, metalness: 0.06, description: "Современная классика с более высокой талией и спокойной короной." },
  { id: "royal-gold", name: "Royal Gold", category: "Королевские", silhouette: "royal", white: "#f8ebc8", black: "#3a2a16", roughness: 0.24, metalness: 0.42, description: "Высокие королевские фигуры с широкой короной и тяжёлым конём." },
  { id: "byzantine", name: "Byzantine", category: "Королевские", silhouette: "byzantine", white: "#f4e6c8", black: "#2c241c", roughness: 0.3, metalness: 0.28, description: "Купольные главы, кресты и массивные основания." },
  { id: "shogun", name: "Shogun", category: "Японские", silhouette: "shogun", white: "#f2e6d0", black: "#1e1814", roughness: 0.36, metalness: 0.16, description: "Шлемы сёгуна, широкие плечи и конь в доспехе." },
  { id: "chinese-imperial", name: "Chinese Imperial", category: "Японские", silhouette: "chinese", white: "#f6ead2", black: "#2a1c16", roughness: 0.32, metalness: 0.2, description: "Императорские крыши, печати и конь с высокой гривой." },
  { id: "dark-fantasy", name: "Dark Fantasy", category: "Фэнтези", silhouette: "darkfantasy", white: "#efe6d8", black: "#1c1618", roughness: 0.4, metalness: 0.18, description: "Шипы, рваные короны и хищный конь." },
  { id: "angel", name: "Angel", category: "Фэнтези", silhouette: "angel", white: "#fffaf2", black: "#2a3140", roughness: 0.26, metalness: 0.1, description: "Крылья, нимбы и светлый вытянутый силуэт." },
  { id: "gothic", name: "Gothic", category: "Фэнтези", silhouette: "gothic", white: "#f0ebe4", black: "#1a1618", roughness: 0.38, metalness: 0.14, description: "Стрельчатые арки, узкие башни и тёмный конь." },
  { id: "jade-set", name: "Jade", category: "Материалы", silhouette: "jade-piece", white: "#e7f4ea", black: "#1d3c30", roughness: 0.22, metalness: 0.08, description: "Округлый нефрит с мягкими плечами." },
  { id: "ice-set", name: "Ice", category: "Материалы", silhouette: "ice-piece", white: "#f4fbff", black: "#243848", roughness: 0.1, metalness: 0.12, description: "Ледяные грани и прозрачный холодный силуэт." },
  { id: "porcelain", name: "Porcelain", category: "Материалы", silhouette: "porcelain", white: "#fffdf8", black: "#2c3338", roughness: 0.18, metalness: 0.04, description: "Тонкий фарфор с гладкой глазурью." },
  { id: "holographic", name: "Holographic", category: "Футуристические", silhouette: "holo", white: "#f4fbff", black: "#2a4460", roughness: 0.12, metalness: 0.48, description: "Голографические пластины и световые рёбра." },
  { id: "robotic", name: "Robotic", category: "Футуристические", silhouette: "robotic", white: "#eef3f6", black: "#243038", roughness: 0.28, metalness: 0.62, description: "Механические суставы, панели и угловатый конь." },
  { id: "geometric", name: "Geometric", category: "Художественные", silhouette: "geometric", white: "#f7f4ee", black: "#222428", roughness: 0.34, metalness: 0.08, description: "Чистые многогранники с узнаваемыми вершинами." },
  { id: "floral", name: "Floral", category: "Художественные", silhouette: "floral", white: "#fff8f4", black: "#3a2830", roughness: 0.42, metalness: 0.04, description: "Лепестки, бутоны и мягкий цветочный конь." },
  { id: "vintage-chess", name: "Vintage Chess", category: "Классические", silhouette: "vintage", white: "#f3ead8", black: "#2c241c", roughness: 0.4, metalness: 0.06, description: "Старинные фигуры с широкой юбкой и мягкой короной." },
  { id: "luxury-classic", name: "Luxury Classic", category: "Классические", silhouette: "luxury", white: "#f8f1e4", black: "#241c16", roughness: 0.22, metalness: 0.18, description: "Парадная классика с высокой короной и тяжёлым конём." },
  { id: "renaissance", name: "Renaissance", category: "Королевские", silhouette: "renaissance", white: "#f6ead4", black: "#32261c", roughness: 0.28, metalness: 0.24, description: "Ренессансные купола, ленты и изящный конь." },
  { id: "medieval-royal", name: "Medieval Royal", category: "Королевские", silhouette: "medieval", white: "#f0e4cc", black: "#241c18", roughness: 0.4, metalness: 0.16, description: "Зубцы, щиты и рыцарский конь." },
  { id: "zen", name: "Zen", category: "Японские", silhouette: "zen", white: "#f4efe6", black: "#2a2824", roughness: 0.46, metalness: 0.04, description: "Спокойные округлые формы и тихий конь." },
  { id: "elf", name: "Elf", category: "Фэнтези", silhouette: "elf", white: "#f4f7ee", black: "#243028", roughness: 0.3, metalness: 0.1, description: "Листья, тонкие короны и лёгкий конь." },
  { id: "dwarven", name: "Dwarven", category: "Фэнтези", silhouette: "dwarven", white: "#f0e6d4", black: "#2a221c", roughness: 0.42, metalness: 0.28, description: "Приземистые фигуры, молоты и бородатый конь." },
  { id: "necromancer", name: "Necromancer", category: "Фэнтези", silhouette: "necromancer", white: "#ece6dc", black: "#1c1820", roughness: 0.44, metalness: 0.12, description: "Костяные короны и тёмный узкий силуэт." },
  { id: "demon", name: "Demon", category: "Фэнтези", silhouette: "demon", white: "#f3e4d8", black: "#241418", roughness: 0.38, metalness: 0.2, description: "Рога, крылья и хищный конь." },
  { id: "diamond-set", name: "Diamond", category: "Материалы", silhouette: "diamond", white: "#f7fbff", black: "#243044", roughness: 0.06, metalness: 0.22, description: "Алмазные грани и острые вершины." },
  { id: "pearl-set", name: "Pearl", category: "Материалы", silhouette: "pearl", white: "#fffaf6", black: "#3a3438", roughness: 0.16, metalness: 0.12, description: "Жемчужные сферы и мягкий блеск." },
  { id: "obsidian-set", name: "Obsidian", category: "Материалы", silhouette: "obsidian-piece", white: "#f2eeea", black: "#161418", roughness: 0.12, metalness: 0.28, description: "Сколотое вулканическое стекло." },
  { id: "neon-set", name: "Neon", category: "Футуристические", silhouette: "neon-piece", white: "#f4fffc", black: "#1c3a40", roughness: 0.18, metalness: 0.4, description: "Световые контуры и неоновые рёбра." },
  { id: "plasma", name: "Plasma", category: "Футуристические", silhouette: "plasma", white: "#f4fbff", black: "#243048", roughness: 0.14, metalness: 0.36, description: "Плазменные кольца и светящиеся главы." },
  { id: "liquid-metal", name: "Liquid Metal", category: "Художественные", silhouette: "liquid", white: "#f4f1ea", black: "#2a2c30", roughness: 0.1, metalness: 0.74, description: "Текучие формы расплавленного металла." },
  { id: "royal-classic", name: "Royal Classic", category: "Классические", silhouette: "royal-classic", white: "#f7f1e6", black: "#241e1a", roughness: 0.28, metalness: 0.1, description: "Парадная классика с широкой короной." },
  { id: "minimal-classic", name: "Minimal Classic", category: "Классические", silhouette: "minimal-classic", white: "#f6f4ef", black: "#2a2c2e", roughness: 0.4, metalness: 0.04, description: "Спокойная классика с упрощённым силуэтом." },
  { id: "royal-silver", name: "Royal Silver", category: "Королевские", silhouette: "royal-silver", white: "#f4f7fa", black: "#2a3036", roughness: 0.2, metalness: 0.55, description: "Серебряные королевские фигуры с высокой короной." },
  { id: "royal-black", name: "Royal Black", category: "Королевские", silhouette: "royal-black", white: "#f3eee6", black: "#161412", roughness: 0.32, metalness: 0.18, description: "Тяжёлые чёрные королевские формы." },
  { id: "japanese-set", name: "Japanese", category: "Японские", silhouette: "japanese", white: "#f4ead8", black: "#241c18", roughness: 0.36, metalness: 0.1, description: "Японские крыши, пояса и спокойный конь." },
  { id: "sakura-set", name: "Sakura", category: "Японские", silhouette: "sakura-piece", white: "#fff6f8", black: "#3a2830", roughness: 0.34, metalness: 0.06, description: "Лепестки сакуры на коронах и пешках." },
  { id: "dragon-dynasty", name: "Dragon Dynasty", category: "Фэнтези", silhouette: "dynasty", white: "#f3e6cc", black: "#2a1814", roughness: 0.38, metalness: 0.16, description: "Династия дракона с гребнями и длинным конём." },
  { id: "light-fantasy", name: "Light Fantasy", category: "Фэнтези", silhouette: "lightfantasy", white: "#fffaf2", black: "#2a3140", roughness: 0.28, metalness: 0.08, description: "Светлое фэнтези с тонкими башнями." },
  { id: "mythology", name: "Mythology", category: "Фэнтези", silhouette: "mythology", white: "#f6ecd8", black: "#2c241c", roughness: 0.3, metalness: 0.2, description: "Солнечные короны и мифический конь." },
  { id: "magic-set", name: "Magic", category: "Фэнтези", silhouette: "magic-piece", white: "#f4eefc", black: "#2a2440", roughness: 0.22, metalness: 0.16, description: "Звёздные навершия и магический силуэт." },
  { id: "glass-set", name: "Glass", category: "Материалы", silhouette: "glass-piece", white: "#f7fbff", black: "#2c3a48", roughness: 0.08, metalness: 0.12, description: "Стеклянные фигуры с прозрачным холодным контуром." },
  { id: "gold-set", name: "Gold", category: "Материалы", silhouette: "gold-piece", white: "#f8efd2", black: "#3a2c16", roughness: 0.22, metalness: 0.62, description: "Золотые тяжёлые фигуры." },
  { id: "ceramic", name: "Ceramic", category: "Материалы", silhouette: "ceramic", white: "#fffaf4", black: "#3a342e", roughness: 0.28, metalness: 0.04, description: "Керамика с округлыми плечами." },
  { id: "black-metal", name: "Black Metal", category: "Материалы", silhouette: "black-metal", white: "#f0f2f4", black: "#1a1c1e", roughness: 0.26, metalness: 0.7, description: "Чёрный металл с острыми рёбрами." },
  { id: "sci-fi", name: "Sci-Fi", category: "Футуристические", silhouette: "scifi", white: "#f4fbff", black: "#243848", roughness: 0.2, metalness: 0.42, description: "Научная фантастика с панелями и антеннами." },
  { id: "mechanical", name: "Mechanical", category: "Футуристические", silhouette: "mechanical", white: "#eef2f4", black: "#24282c", roughness: 0.3, metalness: 0.58, description: "Механические суставы и шестерни." },
  { id: "quantum", name: "Quantum", category: "Футуристические", silhouette: "quantum", white: "#f4f8ff", black: "#243050", roughness: 0.14, metalness: 0.36, description: "Квантовые кольца и светящиеся главы." },
  { id: "paper-set", name: "Paper", category: "Художественные", silhouette: "paper", white: "#fbf7f0", black: "#2c2824", roughness: 0.62, metalness: 0.02, description: "Бумажные складки с ясным силуэтом." },
  { id: "sculptural", name: "Sculptural", category: "Художественные", silhouette: "sculptural", white: "#f6f1ea", black: "#2a2826", roughness: 0.36, metalness: 0.08, description: "Скульптурные фигуры с широкими плечами." },
  { id: "organic", name: "Organic", category: "Художественные", silhouette: "organic", white: "#f7f3ea", black: "#2c2824", roughness: 0.46, metalness: 0.04, description: "Органические изгибы и живой конь." },
];

export const effects: EffectDef[] = [
  { id: "none", name: "Без эффекта", group: "move", description: "Фигура встаёт на клетку сразу." },
  { id: "smooth", name: "Плавное перемещение", group: "move", description: "Мягкий переход на новую клетку." },
  { id: "landing", name: "Мягкое приземление", group: "move", description: "Короткое приседание после хода." },
  { id: "trail", name: "Световой след", group: "move", description: "Свет тянется за фигурой." },
  { id: "particles", name: "Частицы", group: "move", description: "Искры на клетке прибытия." },
  { id: "glow", name: "Мягкое свечение", group: "move", description: "Клетка хода мягко светится." },
  { id: "capture-none", name: "Без эффекта", group: "capture", description: "Фигура исчезает без вспышки." },
  { id: "crystal", name: "Кристаллические частицы", group: "capture", description: "Осколки кристалла на клетке взятия." },
  { id: "flash", name: "Световая вспышка", group: "capture", description: "Короткая вспышка света." },
  { id: "magic", name: "Магический эффект", group: "capture", description: "Кольцо и искры." },
  { id: "smoke", name: "Дым", group: "capture", description: "Мягкий дым над клеткой." },
  { id: "shatter", name: "Разрушение на частицы", group: "capture", description: "Фигура рассыпается." },
  { id: "petals", name: "Цветочные лепестки", group: "capture", description: "Лепестки разлетаются после взятия." },
  { id: "fade", name: "Лёгкое исчезновение", group: "capture", description: "Фигура тает." },
  { id: "metal", name: "Металлический эффект", group: "capture", description: "Металлические блики." },
  { id: "check-none", name: "Без эффекта", group: "check", description: "Король отмечается только цветом клетки." },
  { id: "outline", name: "Световой контур", group: "check", description: "Король получает светлый контур." },
  { id: "pulse", name: "Пульсация", group: "check", description: "Подсветка короля пульсирует." },
  { id: "check-glow", name: "Тематическое свечение", group: "check", description: "Мягкое свечение вокруг короля." },
  { id: "mate-none", name: "Без эффекта", group: "mate", description: "Партия заканчивается обычной подписью." },
  { id: "finale", name: "Финальная анимация", group: "mate", description: "Экран результата и световое завершение." },
  { id: "env-none", name: "Без эффекта", group: "environment", description: "Доска без окружающих частиц." },
  { id: "snow", name: "Снег", group: "environment", description: "Медленные снежинки." },
  { id: "rain", name: "Дождь", group: "environment", description: "Тонкие струи дождя." },
  { id: "env-petals", name: "Лепестки", group: "environment", description: "Падающие лепестки." },
  { id: "leaves", name: "Осенние листья", group: "environment", description: "Кружащиеся листья." },
  { id: "fireflies", name: "Светлячки", group: "environment", description: "Тёплые точки света." },
  { id: "stars", name: "Звёзды", group: "environment", description: "Мерцающие звёзды." },
  { id: "dust", name: "Пыль", group: "environment", description: "Мелкая пыль в воздухе." },
  { id: "fog", name: "Туман", group: "environment", description: "Мягкая дымка." },
  { id: "sparks", name: "Искры", group: "environment", description: "Короткие искры." },
  { id: "lights", name: "Световые частицы", group: "environment", description: "Плавающие огоньки." },
  { id: "env-smoke", name: "Дым", group: "environment", description: "Медленный дым." },
  { id: "runes", name: "Магические символы", group: "environment", description: "Редкие светящиеся знаки." },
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
  { id: "temple", name: "Японский храм", category: "Япония", scene: "temple", description: "Красные ворота и тёмная крыша храма." },
  { id: "library", name: "Королевская библиотека", category: "Интерьер", scene: "library", description: "Высокие шкафы и тёплый свет ламп." },
  { id: "modern-interior", name: "Современный интерьер", category: "Интерьер", scene: "modern-interior", description: "Светлая гостиная с большими окнами." },
  { id: "dark-hall", name: "Тёмный зал", category: "Интерьер", scene: "dark-hall", description: "Каменный зал с редкими факелами." },
  { id: "space-station", name: "Космическая станция", category: "Космос", scene: "space-station", description: "Иллюминаторы и холодный свет панелей." },
  { id: "nebula", name: "Туманность", category: "Космос", scene: "nebula", description: "Цветные облака газа в глубоком небе." },
  { id: "cyber-street", name: "Киберпанк-улица", category: "Город", scene: "cyber-street", description: "Мокрый асфальт и неоновые вывески." },
  { id: "forest", name: "Лес", category: "Природа", scene: "forest", description: "Стволы и зелёный полог листвы." },
  { id: "underwater", name: "Подводный мир", category: "Природа", scene: "underwater", description: "Синяя глубина, лучи и пузыри." },
  { id: "ice-cave", name: "Ледяная пещера", category: "Природа", scene: "ice-cave", description: "Голубые своды и холодный лёд." },
  { id: "desert", name: "Пустыня", category: "Природа", scene: "desert", description: "Дюны и низкое тёплое солнце." },
  { id: "tropics", name: "Тропический остров", category: "Природа", scene: "tropics", description: "Пальмы, песок и бирюзовая вода." },
  { id: "abstract", name: "Абстрактное пространство", category: "Студия", scene: "abstract", description: "Мягкие цветовые плоскости без предметов." },
  { id: "architecture", name: "Архитектурный интерьер", category: "Интерьер", scene: "architecture", description: "Бетон, лестница и высокий проём." },
  { id: "artwork", name: "Художественная композиция", category: "Студия", scene: "artwork", description: "Крупные мазки и спокойная рама." },
  { id: "bamboo-grove", name: "Бамбуковая роща", category: "Япония", scene: "bamboo-grove", description: "Высокие стебли и мягкий зелёный свет." },
  { id: "tea-house", name: "Чайный дом", category: "Япония", scene: "tea-house", description: "Низкая крыша и тёплый свет внутри." },
  { id: "throne-room", name: "Тронный зал", category: "Интерьер", scene: "throne-room", description: "Высокий трон и золотые колонны." },
  { id: "dungeon", name: "Подземелье", category: "Интерьер", scene: "dungeon", description: "Каменный свод и редкий факел." },
  { id: "moon", name: "Луна", category: "Космос", scene: "moon", description: "Большой диск луны над тёмным горизонтом." },
  { id: "asteroid", name: "Пояс астероидов", category: "Космос", scene: "asteroid", description: "Камни в холодном космосе." },
  { id: "rainy-street", name: "Дождливая улица", category: "Город", scene: "rainy-street", description: "Мокрый асфальт и отражения фонарей." },
  { id: "harbor", name: "Гавань", category: "Город", scene: "harbor", description: "Причал, мачты и вечерняя вода." },
  { id: "volcano", name: "Вулкан", category: "Природа", scene: "volcano", description: "Тёмный склон и тёплое свечение." },
  { id: "meadow", name: "Луг", category: "Природа", scene: "meadow", description: "Трава, цветы и светлое небо." },
  { id: "waterfall", name: "Водопад", category: "Природа", scene: "waterfall", description: "Белая вода и мокрые скалы." },
  { id: "lavender", name: "Лавандовое поле", category: "Природа", scene: "lavender", description: "Ряды лаванды до горизонта." },
  { id: "northern-lights", name: "Северное сияние", category: "Природа", scene: "northern-lights", description: "Зелёные ленты в ночном небе." },
  { id: "canyon", name: "Каньон", category: "Природа", scene: "canyon", description: "Красные стены и узкая полоса неба." },
  { id: "haunted-manor", name: "Старинный особняк", category: "Фантастика", scene: "haunted-manor", description: "Тёмный дом и одно освещённое окно." },
  { id: "crystal-cavern", name: "Кристальная пещера", category: "Фантастика", scene: "crystal-cavern", description: "Светящиеся кристаллы в своде." },
  { id: "sky-islands", name: "Небесные острова", category: "Фантастика", scene: "sky-islands", description: "Острова над облаками." },
  { id: "clocktower", name: "Часовая башня", category: "Город", scene: "clocktower", description: "Башня и вечернее небо." },
  { id: "rain-window", name: "Окно в дождь", category: "Интерьер", scene: "rain-window", description: "Капли на стекле и тёплый интерьер." },
  { id: "marble-hall", name: "Мраморный зал", category: "Интерьер", scene: "marble-hall", description: "Светлый мрамор и высокие арки." },
  { id: "lantern-festival", name: "Праздник фонарей", category: "Япония", scene: "lantern-festival", description: "Тёплые фонари над тёмной улицей." },
  { id: "observatory", name: "Обсерватория", category: "Космос", scene: "observatory", description: "Купол и открытое звёздное небо." },
  { id: "workshop", name: "Мастерская", category: "Интерьер", scene: "workshop", description: "Верстак, инструменты и тёплый свет." },
  { id: "twilight-lake", name: "Озеро в сумерках", category: "Природа", scene: "twilight-lake", description: "Тихая вода и последние краски неба." },
  { id: "coral-garden", name: "Коралловый сад", category: "Природа", scene: "coral-garden", description: "Кораллы под прозрачной водой." },
];

export const materials: MaterialDef[] = [
  { id: "auto", name: "Как у предмета", roughness: null, metalness: null, opacity: 1, emissive: "#000000", clearcoat: 0.35, description: "Материал берётся у выбранной доски или комплекта." },
  { id: "matte", name: "Матовый", roughness: 0.82, metalness: 0.02, opacity: 1, emissive: "#000000", clearcoat: 0.05, description: "Мягкая поверхность без резкого блика." },
  { id: "glossy", name: "Глянцевый", roughness: 0.16, metalness: 0.08, opacity: 1, emissive: "#000000", clearcoat: 0.85, description: "Гладкий блеск и ясный отражённый свет." },
  { id: "metallic", name: "Металлический", roughness: 0.24, metalness: 0.86, opacity: 1, emissive: "#000000", clearcoat: 0.4, description: "Плотный металлический отклик." },
  { id: "translucent", name: "Полупрозрачный", roughness: 0.28, metalness: 0.04, opacity: 0.72, emissive: "#000000", clearcoat: 0.3, description: "Сквозь фигуры и клетки слегка виден фон." },
  { id: "glass-material", name: "Стеклянный", roughness: 0.06, metalness: 0.08, opacity: 0.62, emissive: "#000000", clearcoat: 1, description: "Холодное стекло с сильным бликом." },
  { id: "crystal-material", name: "Кристаллический", roughness: 0.1, metalness: 0.16, opacity: 0.8, emissive: "#000000", clearcoat: 0.9, description: "Гранёный кристалл с жёстким светом." },
  { id: "pearl", name: "Перламутровый", roughness: 0.22, metalness: 0.18, opacity: 1, emissive: "#000000", clearcoat: 0.7, description: "Мягкий перламутровый перелив." },
  { id: "wood-material", name: "Деревянный", roughness: 0.64, metalness: 0.03, opacity: 1, emissive: "#000000", clearcoat: 0.18, description: "Тёплая древесная поверхность." },
  { id: "stone-material", name: "Каменный", roughness: 0.48, metalness: 0.06, opacity: 1, emissive: "#000000", clearcoat: 0.12, description: "Плотный камень с спокойным блеском." },
  { id: "glowing", name: "Светящийся", roughness: 0.3, metalness: 0.1, opacity: 1, emissive: "#6d5cff", clearcoat: 0.25, description: "Мягкое внутреннее свечение." },
  { id: "holographic-material", name: "Голографический", roughness: 0.14, metalness: 0.55, opacity: 0.86, emissive: "#3ec8ff", clearcoat: 0.8, description: "Холодный голографический отблеск." },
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
  { id: "sakura-garden", name: "Sakura Garden", boardId: "cherry-blossom-board", pieceSetId: "sakura-set", backgroundId: "lantern-festival", paletteId: "sakura-pink", description: "Вишнёвая доска, фигуры сакуры и праздник фонарей." },
  { id: "frozen-court", name: "Frozen Court", boardId: "frozen-kingdom", pieceSetId: "glass-set", backgroundId: "twilight-lake", paletteId: "arctic-blue", description: "Ледяное королевство и стеклянные фигуры." },
  { id: "atlantis-deep", name: "Atlantis Deep", boardId: "atlantis", pieceSetId: "ceramic", backgroundId: "coral-garden", paletteId: "ocean-turquoise", description: "Затонувший город и керамические фигуры." },
  { id: "quantum-night", name: "Quantum Night", boardId: "cosmic-energy", pieceSetId: "quantum", backgroundId: "observatory", paletteId: "cosmic-violet", description: "Космическая доска и квантовые фигуры." },
  { id: "royal-silver-hall", name: "Royal Silver Hall", boardId: "platinum", pieceSetId: "royal-silver", backgroundId: "marble-hall", paletteId: "silver-mist", description: "Платиновая доска и серебряные королевские фигуры." },
  { id: "enchanted-path", name: "Enchanted Path", boardId: "enchanted-forest", pieceSetId: "light-fantasy", backgroundId: "sky-islands", paletteId: "forest-green", description: "Зачарованный лес и светлое фэнтези." },
  { id: "paper-studio", name: "Paper Studio", boardId: "abstract-art", pieceSetId: "paper-set", backgroundId: "workshop", paletteId: "ivory", description: "Абстрактная доска и бумажные фигуры." },
  { id: "divine-marble", name: "Divine Marble", boardId: "divine-light", pieceSetId: "mythology", backgroundId: "throne-room", paletteId: "champagne-gold", description: "Светлая доска, мифологические фигуры и тронный зал." },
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

export function materialById(id: string) {
  return materials.find((item) => item.id === id) ?? materials[0];
}

export const lightingPresets = [
  { id: "studio", name: "Студия", description: "Ровный свет для спокойной партии." },
  { id: "warm", name: "Тёплый", description: "Тёплый ключевой свет и мягкие тени." },
  { id: "cool", name: "Холодный", description: "Холодный заполняющий свет." },
  { id: "dramatic", name: "Драматичный", description: "Сильный боковой свет и глубокие тени." },
  { id: "soft", name: "Мягкий", description: "Рассеянный свет без резких бликов." },
];

export const cameraPresets = [
  { id: "classic", name: "Классика", theta: 0, phi: 0.7, radius: 16.2 },
  { id: "high", name: "Сверху", theta: 0, phi: 0.38, radius: 15.4 },
  { id: "low", name: "Низко", theta: 0, phi: 1.05, radius: 16.8 },
  { id: "close", name: "Близко", theta: 0, phi: 0.62, radius: 14.2 },
];

export const soundPacks = [
  { id: "wood", name: "Дерево", description: "Короткий деревянный стук фигуры." },
  { id: "glass", name: "Стекло", description: "Высокий стеклянный тон." },
  { id: "digital", name: "Цифра", description: "Сухой электронный щелчок." },
];

export const qualityLevels = [
  { id: "high", name: "Высокое" },
  { id: "balanced", name: "Сбалансированное" },
  { id: "low", name: "Экономное" },
];

export function lightingById(id: string) {
  return lightingPresets.find((item) => item.id === id) ?? lightingPresets[0];
}

export function cameraPresetById(id: string) {
  return cameraPresets.find((item) => item.id === id) ?? cameraPresets[0];
}

export function qualityById(id: string) {
  return qualityLevels.find((item) => item.id === id) ?? qualityLevels[1];
}

export function soundPackById(id: string) {
  return soundPacks.find((item) => item.id === id) ?? soundPacks[0];
}

export function effectById(id: string, group: EffectDef["group"]) {
  return effects.find((item) => item.id === id && item.group === group) ?? effects.find((item) => item.group === group && item.id.endsWith("none")) ?? effects[0];
}
