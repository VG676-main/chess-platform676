import { Chess } from "chess.js";
import { analysisLevel, type AnalysisLevelId } from "@/lib/analysis/levels";
import { terminalScore, type EngineScore } from "@/lib/analysis/score";
import { createEngine, type StockfishEngine } from "@/server/engine/stockfish";

export type AnalyzedLine = {
  multipv: number;
  depth: number;
  score: EngineScore;
  uci: string[];
  san: string[];
};

export type PositionAnalysis = {
  fen: string;
  level: AnalysisLevelId;
  depth: number;
  requestedDepth: number;
  preliminary: boolean;
  terminal: boolean;
  score: EngineScore;
  lines: AnalyzedLine[];
};

const globalAnalysis = globalThis as unknown as { kaissaAnalysisEngine?: StockfishEngine };

function analysisEngine() {
  globalAnalysis.kaissaAnalysisEngine ??= createEngine();
  return globalAnalysis.kaissaAnalysisEngine;
}

export async function disposeAnalysisEngine() {
  if (!globalAnalysis.kaissaAnalysisEngine) return;
  await globalAnalysis.kaissaAnalysisEngine.dispose();
  globalAnalysis.kaissaAnalysisEngine = undefined;
}

function readFen(fen: string) {
  try {
    return new Chess(fen);
  } catch {
    throw new Error("Позиция записана неверно.");
  }
}

function pvToSan(fen: string, uciMoves: string[]) {
  const game = new Chess(fen);
  const san: string[] = [];
  for (const uci of uciMoves) {
    const played = game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.slice(4) || undefined,
    });
    if (!played) break;
    san.push(played.san);
  }
  return san;
}

export async function analyzeFen(fen: string, levelId: string): Promise<PositionAnalysis> {
  const level = analysisLevel(levelId);
  const game = readFen(fen);
  const normalized = game.fen();
  if (game.isCheckmate() || game.isStalemate() || game.isDraw()) {
    const kind = game.isCheckmate() ? "checkmate" : "draw";
    return {
      fen: normalized,
      level: level.id,
      depth: 0,
      requestedDepth: level.depth,
      preliminary: false,
      terminal: true,
      score: terminalScore(kind, game.turn()),
      lines: [],
    };
  }

  const result = await analysisEngine().search({
    fen: normalized,
    skill: 20,
    limitStrength: false,
    uciElo: null,
    depth: level.depth,
    movetimeMs: level.movetimeMs,
    multiPv: level.multiPv,
  });
  const lines = result.lines
    .map((line) => ({
      multipv: line.multipv,
      depth: line.depth,
      score: { cp: line.scoreCp, mate: line.mate },
      uci: line.pv,
      san: pvToSan(normalized, line.pv),
    }))
    .filter((line) => line.san.length > 0);
  const best = lines[0];
  if (!best) throw new Error("Stockfish не вернул вариант.");
  return {
    fen: normalized,
    level: level.id,
    depth: best.depth,
    requestedDepth: level.depth,
    preliminary: best.depth < level.depth,
    terminal: false,
    score: best.score,
    lines,
  };
}
