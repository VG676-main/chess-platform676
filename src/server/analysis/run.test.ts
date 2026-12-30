import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { START_FEN } from "@/lib/chess/pgn";
import { analyzeFen, disposeAnalysisEngine } from "./run";
import { analyzeGameReport } from "./game";

describe("stockfish position analysis", () => {
  it("returns a real evaluation and legal principal variation", async () => {
    try {
      const analysis = await analyzeFen(START_FEN, "quick");
      assert.equal(analysis.terminal, false);
      assert.ok(analysis.lines.length >= 1);
      assert.ok(analysis.depth >= 1);
      assert.ok(analysis.score.cp != null || analysis.score.mate != null);
      assert.ok(["e4", "d4", "Nf3", "c4", "g3", "Nc3", "e3", "b3", "f4", "d3"].includes(analysis.lines[0]!.san[0]!));
    } finally {
      await disposeAnalysisEngine();
    }
  });

  it("classifies a short game from engine evaluations", async () => {
    try {
      const report = await analyzeGameReport(START_FEN, ["e4", "e5"], "quick");
      assert.equal(report.moves.length, 2);
      assert.equal(report.evaluations?.length, 3);
      assert.ok(report.white.accuracy >= 0 && report.white.accuracy <= 100);
      assert.ok(report.moves[0]!.bestSan.length > 0);
    } finally {
      await disposeAnalysisEngine();
    }
  });

  it("rejects an illegal position", async () => {
    await assert.rejects(() => analyzeFen("not-a-fen", "quick"));
  });
});
