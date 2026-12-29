import calibrationJson from "@/lib/bots/calibration.json";
import type { CalibrationFile } from "@/lib/bots/calibration";

export type StrengthSettings = {
  targetElo: number;
  skill: number;
  limitStrength: boolean;
  uciElo: number | null;
  depth: number;
  nodes: number | null;
  movetimeMs: number;
  multiPv: number;
  inaccuracyCp: number;
  errorChance: number;
  shallowMiss: boolean;
  missChance: number;
};

const calibration = calibrationJson as CalibrationFile;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export const rosterElos = [400, 800, 1000, 1200, 1500, 1750, 2000, 2200, 2500, 2900];

export function normalizeElo(elo: number): number {
  if (!Number.isFinite(elo)) return 1000;
  return clamp(Math.round(elo), 400, 2900);
}

export function listStrengthLevels(step = 100): number[] {
  void step;
  return [...rosterElos];
}

export function strengthSettings(eloInput: number): StrengthSettings {
  const elo = normalizeElo(eloInput);

  if (elo >= 1320) {
    const depth = elo >= 2200 ? 16 : elo >= 1800 ? 15 : 14;
    return {
      targetElo: elo,
      skill: 20,
      limitStrength: true,
      uciElo: clamp(elo, 1320, 2900),
      depth,
      nodes: null,
      movetimeMs: elo >= 2500 ? 900 : elo >= 1800 ? 850 : 780,
      multiPv: 4,
      inaccuracyCp: elo >= 2300 ? 3 : elo >= 1900 ? 6 : elo >= 1600 ? 8 : 10,
      errorChance: elo >= 2300 ? 1 : elo >= 1900 ? 2 : elo >= 1600 ? 3 : 4,
      shallowMiss: false,
      missChance: 0,
    };
  }

  const bands = [
    { max: 100, depth: 1, skill: 0, errorChance: 99, missChance: 96, inaccuracyCp: 990 },
    { max: 200, depth: 1, skill: 0, errorChance: 97, missChance: 88, inaccuracyCp: 900 },
    { max: 300, depth: 1, skill: 1, errorChance: 96, missChance: 82, inaccuracyCp: 800 },
    { max: 400, depth: 2, skill: 1, errorChance: 93, missChance: 74, inaccuracyCp: 720 },
    { max: 500, depth: 2, skill: 2, errorChance: 84, missChance: 61, inaccuracyCp: 575 },
    { max: 600, depth: 2, skill: 2, errorChance: 83, missChance: 59, inaccuracyCp: 560 },
    { max: 700, depth: 2, skill: 2, errorChance: 82, missChance: 60, inaccuracyCp: 580 },
    { max: 800, depth: 2, skill: 2, errorChance: 78, missChance: 56, inaccuracyCp: 540 },
    { max: 900, depth: 2, skill: 2, errorChance: 74, missChance: 52, inaccuracyCp: 500 },
    { max: 1000, depth: 2, skill: 2, errorChance: 73, missChance: 51, inaccuracyCp: 490 },
    { max: 1100, depth: 2, skill: 3, errorChance: 60, missChance: 36, inaccuracyCp: 400 },
    { max: 1200, depth: 4, skill: 5, errorChance: 48, missChance: 28, inaccuracyCp: 300 },
    { max: 1319, depth: 4, skill: 5, errorChance: 40, missChance: 18, inaccuracyCp: 250 },
  ];
  const band = bands.find((item) => elo <= item.max) ?? bands[bands.length - 1]!;
  return {
    targetElo: elo,
    skill: band.skill,
    limitStrength: false,
    uciElo: null,
    depth: band.depth,
    nodes: null,
    movetimeMs: 200,
    multiPv: 8,
    inaccuracyCp: band.inaccuracyCp,
    errorChance: band.errorChance,
    shallowMiss: true,
    missChance: band.missChance,
  };
}

export function measuredElo(targetElo: number): number {
  const target = normalizeElo(targetElo);
  const exact = calibration.levels.find((level) => level.targetElo === target);
  if (exact) return exact.measuredElo;

  const sorted = [...calibration.levels].sort((a, b) => a.targetElo - b.targetElo);
  if (sorted.length === 0) return target;

  const below = [...sorted].reverse().find((level) => level.targetElo <= target);
  const above = sorted.find((level) => level.targetElo >= target);
  if (below && above && below.targetElo !== above.targetElo) {
    const span = above.targetElo - below.targetElo;
    const mix = (target - below.targetElo) / span;
    return Math.round(below.measuredElo + (above.measuredElo - below.measuredElo) * mix);
  }
  return (below ?? above)?.measuredElo ?? target;
}

export function calibrationSummary() {
  return {
    engine: calibration.engine,
    calibratedAt: calibration.calibratedAt,
    note: calibration.note,
    levels: calibration.levels,
  };
}

export function nearestLevel(elo: number): number {
  const target = normalizeElo(elo);
  const levels = listStrengthLevels(100);
  return levels.reduce((best, level) =>
    Math.abs(level - target) < Math.abs(best - target) ? level : best,
  );
}
