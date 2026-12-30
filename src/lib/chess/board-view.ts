import type { Square } from "chess.js";

export type BoardMode = "2d" | "3d" | "hybrid";
export type BoardOrientation = "white" | "black";

export const BOARD_MODE_KEY = "larpchess_board_mode";

const modeListeners = new Set<() => void>();

export function subscribeBoardMode(listener: () => void) {
  modeListeners.add(listener);
  return () => {
    modeListeners.delete(listener);
  };
}

export function readBoardMode(): BoardMode {
  if (typeof window === "undefined") return "2d";
  return parseBoardMode(window.localStorage.getItem(BOARD_MODE_KEY));
}

export function writeBoardMode(mode: BoardMode) {
  window.localStorage.setItem(BOARD_MODE_KEY, mode);
  for (const listener of modeListeners) listener();
}

export function serverBoardMode(): BoardMode {
  return "2d";
}

const orientationListeners = new Set<() => void>();

export function subscribeBoardOrientation(listener: () => void) {
  orientationListeners.add(listener);
  return () => {
    orientationListeners.delete(listener);
  };
}

export function readBoardOrientation(persistKey: string, fallback: BoardOrientation): BoardOrientation {
  if (typeof window === "undefined") return fallback;
  const saved = window.sessionStorage.getItem(`larpchess_orient_${persistKey}`);
  return saved === "white" || saved === "black" ? saved : fallback;
}

export function writeBoardOrientation(persistKey: string, orientation: BoardOrientation) {
  window.sessionStorage.setItem(`larpchess_orient_${persistKey}`, orientation);
  for (const listener of orientationListeners) listener();
}

export function parseBoardMode(value: string | null | undefined): BoardMode {
  return value === "3d" || value === "hybrid" ? value : "2d";
}

export function squareToWorld(square: Square): { x: number; z: number } {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]);
  return {
    x: file - 3.5,
    z: 3.5 - (rank - 1),
  };
}

export function worldToSquare(x: number, z: number): Square | null {
  if (x < -4 || x > 4 || z < -4 || z > 4) return null;
  const file = Math.min(7, Math.max(0, Math.floor(x + 4)));
  const rank = Math.min(8, Math.max(1, 8 - Math.floor(z + 4)));
  if (file < 0 || file > 7 || rank < 1 || rank > 8) return null;
  return `${"abcdefgh"[file]}${rank}` as Square;
}

export function cameraSide(orientation: BoardOrientation): number {
  return orientation === "white" ? 0 : Math.PI;
}
