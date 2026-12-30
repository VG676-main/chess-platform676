import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Chess } from "chess.js";
import { puzzles } from "./catalog";
import { dailyPuzzleId, earnedRewards, moscowDay, streakFromDays } from "./daily";
import { acceptsEngineGoal, playUserMove, replay } from "./check";
import { publicPuzzle } from "./types";

describe("puzzle bank", () => {
  it("keeps every stored line legal and hides the solution from the public card", () => {
    assert.ok(puzzles.length >= 20);
    assert.equal(new Set(puzzles.map((puzzle) => puzzle.prompt)).size, puzzles.length);
    const themes = new Set(puzzles.flatMap((puzzle) => puzzle.themes));
    for (const theme of ["mate1", "mate2", "mate3", "mate4", "fork", "pin", "draw", "defend", "sacrifice", "discovered", "zwischenzug", "attraction", "deflection"] as const) {
      assert.equal(themes.has(theme), true, theme);
    }
    for (const puzzle of puzzles) {
      const game = new Chess(puzzle.fen);
      assert.equal(game.isGameOver(), false, puzzle.id);
      for (const san of puzzle.solution) {
        assert.ok(game.move(san), `${puzzle.id} ${san}`);
      }
      if (puzzle.goal === "mate") assert.equal(game.isCheckmate(), true, puzzle.id);
      const card = publicPuzzle(puzzle);
      assert.equal("solution" in card, false);
      assert.equal("explanation" in card, false);
    }
  });

  it("accepts the stored first move and rejects an illegal move", () => {
    const puzzle = puzzles.find((item) => item.id === "mate1-back-rank");
    assert.ok(puzzle);
    const played = playUserMove(puzzle.fen, [], { from: "e1", to: "e8" });
    assert.equal(played?.san, "Re8#");
    assert.equal(playUserMove(puzzle.fen, [], { from: "e1", to: "a2" }), null);
    assert.equal(replay(puzzle.fen, puzzle.solution).isCheckmate(), true);
  });

  it("keeps a drawing move inside the draw band and rejects a losing alternative", () => {
    const puzzle = puzzles.find((item) => item.id === "draw-queen");
    assert.ok(puzzle);
    const saved = playUserMove(puzzle.fen, [], { from: "d1", to: "d8" });
    assert.ok(saved);
    assert.equal(acceptsEngineGoal(puzzle, saved.game.fen(), { cp: -10, mate: null }, ["Rxd8+"]), true);
    const lost = playUserMove(puzzle.fen, [], { from: "e1", to: "e2" });
    assert.ok(lost);
    assert.equal(acceptsEngineGoal(puzzle, lost.game.fen(), { cp: -220, mate: null }, ["Ke2"]), false);
  });
});

describe("daily puzzle calendar", () => {
  it("uses the Moscow day and keeps the same puzzle for that day", () => {
    const day = moscowDay(new Date("2026-12-30T21:30:00Z"));
    assert.equal(day, "2026-12-31");
    const ids = puzzles.map((puzzle) => puzzle.id);
    assert.equal(dailyPuzzleId(day, ids), dailyPuzzleId(day, ids));
  });

  it("counts a streak through yesterday and awards cosmetic marks", () => {
    const streak = streakFromDays(["2026-12-28", "2026-12-29"], "2026-12-30");
    assert.equal(streak.current, 2);
    assert.equal(streak.best, 2);
    const broken = streakFromDays(["2026-12-27", "2026-12-29", "2026-12-30"], "2026-12-30");
    assert.equal(broken.current, 2);
    assert.equal(broken.best, 2);
    assert.deepEqual(earnedRewards(7).map((item) => item.id), ["streak-3", "streak-7"]);
  });
});
