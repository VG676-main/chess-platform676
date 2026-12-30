export type EngineScore = {
  cp: number | null;
  mate: number | null;
};

export function scoreFromSideToMove(score: EngineScore): number {
  if (score.mate != null) {
    if (score.mate > 0) return 10000 - score.mate;
    if (score.mate < 0) return -10000 - score.mate;
    return 0;
  }
  return score.cp ?? 0;
}

export function winPercent(score: EngineScore): number {
  if (score.mate != null) {
    if (score.mate > 0) return 100;
    if (score.mate < 0) return 0;
    return 50;
  }
  const cp = Math.max(-1000, Math.min(1000, score.cp ?? 0));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

export function moveAccuracy(winDrop: number): number {
  const drop = Math.max(0, winDrop);
  const raw = 103.1668 * Math.exp(-0.04354 * drop) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

export function formatWhiteScore(score: EngineScore, whiteToMove: boolean): string {
  const mate = score.mate == null ? null : whiteToMove ? score.mate : -score.mate;
  if (mate != null && mate !== 0) return mate > 0 ? `Белые ставят мат через ${mate}` : `Чёрные ставят мат через ${Math.abs(mate)}`;
  const cp = score.cp ?? 0;
  const whiteCp = whiteToMove ? cp : -cp;
  const pawns = whiteCp / 100;
  const sign = pawns > 0 ? "+" : "";
  return `${sign}${pawns.toFixed(2)}`;
}

export function terminalScore(kind: "checkmate" | "draw", sideToMove: "w" | "b"): EngineScore {
  void sideToMove;
  if (kind === "draw") return { cp: 0, mate: null };
  return { cp: null, mate: -1 };
}
