import { Chess } from "chess.js";
import { getCharacter } from "@/lib/bots/characters";
import { bookMove } from "@/lib/bots/openings";
import { personalityBonus, type ArchetypeId } from "@/lib/bots/personalities";
import { strengthSettings } from "@/lib/bots/strength";
import type { OpeningFamily } from "@/lib/bots/openings";
import { lineScore, searchPosition, type EngineLine, type StockfishEngine } from "@/server/engine/stockfish";

export type ChosenMove = {
  uci: string;
  san: string;
  source: "book" | "engine" | "controlled-error";
  openingName: string | null;
};

function hashText(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pieceCount(fen: string) {
  let count = 0;
  const board = fen.split(" ")[0] ?? "";
  for (const char of board) {
    if (/[pnbrqkPNBRQK]/.test(char)) count += 1;
  }
  return count;
}

function legalSan(fen: string, uci: string): string | null {
  const game = new Chess(fen);
  try {
    const played = game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length > 4 ? uci[4] : undefined,
    });
    return played?.san ?? null;
  } catch {
    return null;
  }
}

function candidateMoves(lines: EngineLine[]) {
  const seen = new Set<string>();
  const moves: { uci: string; score: number; line: EngineLine }[] = [];
  for (const line of lines) {
    const uci = line.pv[0];
    if (!uci || seen.has(uci)) continue;
    seen.add(uci);
    moves.push({ uci, score: lineScore(line), line });
  }
  return moves;
}

export async function chooseBotMove(input: {
  fen: string;
  historyLength: number;
  elo: number;
  archetype: ArchetypeId;
  characterId: string;
  preferredFamilies: OpeningFamily[];
  useBook?: boolean;
  search?: (request: Parameters<StockfishEngine["search"]>[0]) => ReturnType<StockfishEngine["search"]>;
}): Promise<ChosenMove> {
  const settings = strengthSettings(input.elo);
  const character = getCharacter(input.characterId);
  if (input.useBook !== false) {
    const booked = bookMove({
      fen: input.fen,
      historyLength: input.historyLength,
      elo: input.elo,
      archetype: input.archetype,
      characterId: input.characterId,
      preferredFamilies: input.preferredFamilies,
      preferredLines: character?.preferredLines,
      whiteFirstMove: character?.whiteFirstMove,
      openingBonus: character?.openingBonus,
    });
    if (booked) {
      const game = new Chess(input.fen);
      const played = game.move(booked.san);
      if (played) {
        return {
          uci: `${played.from}${played.to}${played.promotion ?? ""}`,
          san: played.san,
          source: "book",
          openingName: booked.name,
        };
      }
    }
  }

  const search = input.search ?? searchPosition;
  const endgameBoost =
    pieceCount(input.fen) <= 14
      ? input.archetype === "endgame-master" || input.characterId === "bobby-the-legend" || input.characterId === "legend"
        ? 2
        : 1
      : 0;

  const missRoll = hashText(`${input.elo}:${input.fen}:miss`) % 100;
  const useShallow = settings.shallowMiss && missRoll < settings.missChance;
  const result = await search({
    fen: input.fen,
    skill: settings.skill,
    limitStrength: settings.limitStrength,
    uciElo: settings.uciElo,
    depth: useShallow ? 1 : settings.depth + endgameBoost,
    movetimeMs: useShallow ? 80 : settings.movetimeMs,
    multiPv: settings.multiPv,
  });

  const candidates = candidateMoves(result.lines).filter((item) => legalSan(input.fen, item.uci));
  if (candidates.length === 0 && !result.bestmove) {
    throw new Error("Stockfish не вернул ход.");
  }

  let chosenUci = result.bestmove && legalSan(input.fen, result.bestmove) ? result.bestmove : candidates[0]?.uci;
  if (!chosenUci) throw new Error("Stockfish вернул незаконный ход.");

  if (settings.limitStrength && result.bestmove) {
    const limited = candidates.find((item) => item.uci === result.bestmove);
    const limitedScore = limited?.score ?? (candidates[0] ? candidates[0].score : 0);
    const ranked = [...candidates].sort((a, b) => {
      const bonusA = personalityBonus(input.fen, a.uci, input.archetype, input.elo, input.characterId);
      const bonusB = personalityBonus(input.fen, b.uci, input.archetype, input.elo, input.characterId);
      return b.score + bonusB - (a.score + bonusA);
    });
    const personalityPick = ranked.find((item) => item.score >= limitedScore - settings.inaccuracyCp);
    if (!limited) {
      chosenUci = result.bestmove;
    } else if (personalityPick && personalityPick.score <= limitedScore + 8) {
      chosenUci = personalityPick.uci;
    } else {
      chosenUci = result.bestmove;
    }
  } else {
    const bestScore = candidates[0]?.score ?? 0;
    const ranked = candidates
      .map((item) => ({
        ...item,
        ranked: item.score + personalityBonus(input.fen, item.uci, input.archetype, input.elo, input.characterId),
      }))
      .sort((a, b) => b.ranked - a.ranked);

    const errorRoll = hashText(`${input.elo}:${input.fen}:error`) % 100;
    const wantsError = errorRoll < settings.errorChance;
    if (wantsError) {
      const weaker = ranked.filter(
        (item) => item.score <= bestScore - Math.min(40, settings.inaccuracyCp / 4) && item.score >= bestScore - settings.inaccuracyCp,
      );
      const worst = [...ranked].sort((a, b) => a.score - b.score).slice(0, 3);
      const pool = settings.inaccuracyCp >= 1000 && worst.length > 0 ? worst : weaker.length > 0 ? weaker : ranked.slice(1);
      const pick = pool[hashText(`${input.elo}:${input.fen}:pick`) % Math.max(1, pool.length)];
      if (pick) {
        chosenUci = pick.uci;
        const san = legalSan(input.fen, chosenUci);
        if (san) {
          return { uci: chosenUci, san, source: "controlled-error", openingName: null };
        }
      }
    } else {
      const safe = ranked.find((item) => item.score >= bestScore - settings.inaccuracyCp);
      if (safe) chosenUci = safe.uci;
    }
  }

  const san = legalSan(input.fen, chosenUci);
  if (!san) throw new Error("Выбранный ход бота незаконен.");
  return { uci: chosenUci, san, source: "engine", openingName: null };
}

export async function evaluateForBot(fen: string, botColor: "w" | "b", elo: number) {
  const settings = strengthSettings(elo);
  const game = new Chess(fen);
  const result = await searchPosition({
    fen,
    skill: 20,
    limitStrength: false,
    uciElo: null,
    depth: Math.max(8, settings.depth),
    movetimeMs: 250,
    multiPv: 1,
  });
  const line = result.lines[0];
  const score = line ? lineScore(line) : 0;
  return game.turn() === botColor ? score : -score;
}
