import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { classifyMove, buildGameReport, type PositionEval } from "./classify";
import { importPgn, positionsFor } from "./pgn-import";
import { moveAccuracy, winPercent } from "./score";
import { isBookMove } from "./book";

function evalAt(fen: string, cp: number, san: string, depth = 12): PositionEval {
  return {
    fen,
    depth,
    requestedDepth: 12,
    preliminary: false,
    score: { cp, mate: null },
    lines: [{ san: [san], score: { cp, mate: null }, depth }],
  };
}

describe("analysis classification", () => {
  it("marks a book move from the opening library", () => {
    assert.equal(isBookMove("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "e4"), true);
  });

  it("classifies a quiet engine move as best and a large drop as a blunder", () => {
    const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    const afterBest = positionsFor(start, ["e4"])[1]!;
    const best = classifyMove({
      ply: 1,
      san: "e4",
      before: evalAt(start, 30, "e4"),
      after: evalAt(afterBest, -20, "e5"),
    });
    assert.equal(best.classification, "book");

    const quiet = positionsFor("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Bc5",
      "c3",
      "Nf6",
      "d3",
      "d6",
    ]).at(-1)!;
    assert.equal(isBookMove(quiet, "h3"), false);
    const afterQuiet = positionsFor(quiet, ["h3"])[1]!;
    const good = classifyMove({
      ply: 11,
      san: "h3",
      before: evalAt(quiet, 25, "h3"),
      after: evalAt(afterQuiet, -20, "a6"),
    });
    assert.equal(good.classification, "best");

    const blunderFen = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
    const afterBlunder = positionsFor(blunderFen, ["Qh5"])[1]!;
    const blunder = classifyMove({
      ply: 3,
      san: "Qh5",
      before: evalAt(blunderFen, 30, "Nf3"),
      after: evalAt(afterBlunder, 280, "Nc6"),
    });
    assert.equal(blunder.classification, "blunder");
    assert.match(blunder.explanation, /Nf3/);
    assert.ok(blunder.winDrop > 15);

    const beforeNf6 = positionsFor(start, ["e4", "e5", "Qh5", "Nc6", "Bc4"]).at(-1)!;
    const afterNf6 = positionsFor(beforeNf6, ["Nf6"])[1]!;
    const hungMate = classifyMove({
      ply: 6,
      san: "Nf6",
      before: evalAt(beforeNf6, 20, "g6"),
      after: {
        fen: afterNf6,
        depth: 12,
        requestedDepth: 12,
        preliminary: false,
        score: { cp: null, mate: 1 },
        lines: [{ san: ["Qxf7#"], score: { cp: null, mate: 1 }, depth: 12 }],
      },
    });
    assert.equal(hungMate.color, "b");
    assert.ok(hungMate.winAfter < 5);
    assert.ok(hungMate.winDrop > 40);
    assert.notEqual(hungMate.classification, "best");
    assert.notEqual(hungMate.classification, "book");
  });

  it("does not invent accuracy before a win-chance drop is known", () => {
    assert.equal(moveAccuracy(0) > 99, true);
    assert.ok(winPercent({ cp: 0, mate: null }) > 49 && winPercent({ cp: 0, mate: null }) < 51);
    assert.equal(winPercent({ cp: null, mate: 2 }), 100);
  });

  it("imports a legal PGN and rejects a broken one", () => {
    const imported = importPgn("1. e4 e5 2. Nf3 Nc6 1-0");
    assert.deepEqual(imported.moves, ["e4", "e5", "Nf3", "Nc6"]);
    assert.throws(() => importPgn("1. e4 e5 2. Ke3"), /невозможный ход/);
  });

  it("summarizes a finished report from classified moves", () => {
    const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    const after = positionsFor(start, ["e4"])[1]!;
    const move = classifyMove({
      ply: 1,
      san: "e4",
      before: evalAt(start, 30, "e4"),
      after: evalAt(after, -20, "e5"),
    });
    const report = buildGameReport([move]);
    assert.equal(report.white.best + report.white.good, 1);
    assert.equal(report.black.accuracy, 0);
    assert.equal(report.bestMove?.san, "e4");
  });
});
