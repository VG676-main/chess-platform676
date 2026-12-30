import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildCoachReport, buildLearningPlan } from "./report";
import { drills } from "@/lib/training/drills";
import { Chess } from "chess.js";

describe("coach report", () => {
  it("does not invent accuracy before a game is analyzed", () => {
    const report = buildCoachReport({
      games: [{ id: "g1", outcome: "win", playerColor: "w", moves: ["e4", "c5"], analysis: null }],
      puzzlesSolved: 1,
      puzzlesFailed: 0,
      trainingSolved: 0,
      dailyStreak: 0,
    });
    assert.equal(report.accuracy, null);
    assert.equal(report.analyzed, 0);
    assert.match(report.weaknesses.join(" "), /Разобранных партий пока нет/);
    const plan = buildLearningPlan(report);
    assert.equal(plan.some((item) => item.id === "analyze"), true);
  });

  it("keeps every training line legal", () => {
    for (const drill of drills) {
      const game = new Chess(drill.fen);
      for (const san of drill.solution) assert.ok(game.move(san), `${drill.id} ${san}`);
      for (const san of drill.accept ?? []) {
        const probe = new Chess(drill.fen);
        assert.ok(probe.move(san), `${drill.id} ${san}`);
      }
    }
  });
});
