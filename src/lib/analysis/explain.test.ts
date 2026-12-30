import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { classifyMove } from "./classify";
import { explainMove } from "./explain";
import { positionsFor } from "./pgn-import";

describe("move explanations", () => {
  it("names a missed mate only when the opponent can mate at once", () => {
    const before = positionsFor("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", ["e4", "e5", "Qh5", "Nc6", "Bc4"]).at(-1)!;
    const after = positionsFor(before, ["Nf6"])[1]!;
    const move = classifyMove({
      ply: 6,
      san: "Nf6",
      before: {
        fen: before,
        depth: 12,
        requestedDepth: 12,
        preliminary: false,
        score: { cp: 20, mate: null },
        lines: [{ san: ["g6"], score: { cp: 20, mate: null }, depth: 12 }],
      },
      after: {
        fen: after,
        depth: 12,
        requestedDepth: 12,
        preliminary: false,
        score: { cp: null, mate: 1 },
        lines: [{ san: ["Qxf7#"], score: { cp: null, mate: 1 }, depth: 12 }],
      },
    });
    assert.equal(move.classification, "blunder");
    assert.ok(move.reasons.includes("missed-mate"));
    assert.match(move.insight.opponentReply, /Qxf7#/);
    assert.match(move.insight.better, /g6/);
    assert.equal(move.reasons.includes("allowed-fork"), false);
  });

  it("does not invent a fork when the reply attacks one piece", () => {
    const insight = explainMove({
      fenBefore: "4k3/8/8/8/8/8/4N3/4K3 w - - 0 1",
      san: "Kf2",
      bestSan: "Kf2",
      bestLine: ["Kf2"],
      replySan: "Ke7",
      replyLine: ["Ke7"],
      classification: "good",
      winDrop: 0,
      beforeScore: { cp: 0, mate: null },
      afterMoverScore: { cp: 0, mate: null },
      phase: "endgame",
    });
    assert.deepEqual(insight.reasons, []);
  });

  it("marks an undefended piece when the reply can take it", () => {
    const insight = explainMove({
      fenBefore: "4k3/r7/8/8/8/8/8/R3K3 w - - 0 1",
      san: "Kd2",
      bestSan: "Rxa7",
      bestLine: ["Rxa7"],
      replySan: "Ke7",
      replyLine: ["Ke7"],
      classification: "mistake",
      winDrop: 15,
      beforeScore: { cp: 400, mate: null },
      afterMoverScore: { cp: 100, mate: null },
      phase: "endgame",
    });
    assert.equal(insight.reasons.includes("missed-capture"), true);
  });
});
