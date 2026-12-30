import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Chess } from "chess.js";
import { openingLines } from "@/lib/bots/openings";
import { detectOpening, fenAfter, openingCatalog } from "./library";

describe("opening library", () => {
  it("keeps every stored line legal and detects a known opening", () => {
    assert.equal(openingCatalog.length, openingLines.length);
    for (const line of openingCatalog) {
      const game = new Chess();
      for (const san of line.moves) assert.ok(game.move(san), `${line.id} ${san}`);
      assert.equal(fenAfter(line.moves, line.moves.length).includes(" "), true);
    }
    const found = detectOpening(["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"]);
    assert.equal(found?.id, "sicilian-najdorf");
    assert.equal(detectOpening(["a3"]), null);
  });
});
