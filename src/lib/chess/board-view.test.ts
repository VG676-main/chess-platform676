import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Square } from "chess.js";
import {
  cameraSide,
  parseBoardMode,
  squareToWorld,
  worldToSquare,
} from "./board-view";

describe("board view mapping", () => {
  it("keeps every square on the board after a round trip", () => {
    for (const file of "abcdefgh") {
      for (let rank = 1; rank <= 8; rank += 1) {
        const square = `${file}${rank}` as Square;
        const point = squareToWorld(square);
        assert.equal(worldToSquare(point.x, point.z), square);
      }
    }
  });

  it("places white on the near side and black opposite", () => {
    const whiteKing = squareToWorld("e1");
    const blackKing = squareToWorld("e8");
    assert.ok(whiteKing.z > blackKing.z);
    assert.equal(cameraSide("white"), 0);
    assert.equal(cameraSide("black"), Math.PI);
  });

  it("keeps the outer board edges on the corner squares", () => {
    assert.equal(worldToSquare(-4, 4), "a1");
    assert.equal(worldToSquare(4, 4), "h1");
    assert.equal(worldToSquare(-4, -4), "a8");
    assert.equal(worldToSquare(4, -4), "h8");
  });

  it("accepts only the three board modes", () => {
    assert.equal(parseBoardMode("3d"), "3d");
    assert.equal(parseBoardMode("hybrid"), "hybrid");
    assert.equal(parseBoardMode("2d"), "2d");
    assert.equal(parseBoardMode("flat"), "2d");
  });
});
