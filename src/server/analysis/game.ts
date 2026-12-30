import { buildGameReport, classifyMove, type GameReport, type PositionEval } from "@/lib/analysis/classify";
import { positionsFor } from "@/lib/analysis/pgn-import";
import { analyzeFen } from "@/server/analysis/run";

export async function analyzeGameReport(
  startFen: string,
  moves: string[],
  level: string,
): Promise<GameReport> {
  const positions = positionsFor(startFen, moves);
  const evaluations: PositionEval[] = [];
  for (const fen of positions) {
    const analysis = await analyzeFen(fen, level);
    evaluations.push({
      fen: analysis.fen,
      depth: analysis.depth,
      requestedDepth: analysis.requestedDepth,
      preliminary: analysis.preliminary,
      score: analysis.score,
      lines: analysis.lines.map((line) => ({
        san: line.san,
        score: line.score,
        depth: line.depth,
      })),
    });
  }
  const classified = moves.map((san, index) =>
    classifyMove({
      ply: index + 1,
      san,
      before: evaluations[index]!,
      after: evaluations[index + 1]!,
    }),
  );
  return { ...buildGameReport(classified), evaluations };
}
