function channel(value: number) {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string) {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((part) => part + part).join("") : raw;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some((part) => Number.isNaN(part))) return 0;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string) {
  const left = luminance(a);
  const right = luminance(b);
  const lighter = Math.max(left, right);
  const darker = Math.min(left, right);
  return (lighter + 0.05) / (darker + 0.05);
}

export type ContrastIssue = {
  pair: string;
  ratio: number;
};

export function suggestedPieceColors(
  colors: {
    light: string;
    dark: string;
    whitePiece: string;
    blackPiece: string;
  },
  preferredWhite: string,
  preferredBlack: string,
) {
  const candidates = [
    [preferredWhite, preferredBlack],
    ["#fffaf4", "#1c1916"],
    ["#fffaf4", "#3d342c"],
    ["#f7f1e6", "#2a2420"],
  ];
  let best = { whitePiece: preferredWhite, blackPiece: preferredBlack, score: -1 };
  for (const [whitePiece, blackPiece] of candidates) {
    const score = Math.min(contrastRatio(whitePiece, colors.dark), contrastRatio(blackPiece, colors.light));
    if (score > best.score) best = { whitePiece, blackPiece, score };
  }
  return { whitePiece: best.whitePiece, blackPiece: best.blackPiece };
}

export function appearanceContrastIssues(colors: {
  light: string;
  dark: string;
  whitePiece: string;
  blackPiece: string;
}) {
  const checks: Array<[string, string, string, number]> = [
    ["Белые фигуры на тёмных клетках", colors.whitePiece, colors.dark, 2.2],
    ["Чёрные фигуры на светлых клетках", colors.blackPiece, colors.light, 2.2],
    ["Белые фигуры на светлых клетках", colors.whitePiece, colors.light, 1.06],
    ["Чёрные фигуры на тёмных клетках", colors.blackPiece, colors.dark, 1.55],
    ["Светлые и тёмные клетки", colors.light, colors.dark, 1.35],
  ];
  return checks
    .map(([pair, a, b, minimum]) => ({ pair, ratio: contrastRatio(a, b), minimum }))
    .filter((item) => item.ratio < item.minimum)
    .map(({ pair, ratio }) => ({ pair, ratio }));
}
