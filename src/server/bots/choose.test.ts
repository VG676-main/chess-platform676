import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { Chess } from "chess.js";
import { chooseBotMove } from "@/server/bots/choose";
import { disposeEngine, resolveEngineLaunch } from "@/server/engine/stockfish";

describe("bot move choice", () => {
  after(async () => {
    await disposeEngine();
  });

  it("asks Stockfish for a legal move when the opening book is off", async () => {
    assert.ok(resolveEngineLaunch());
    const fen = new Chess().fen();
    const chosen = await chooseBotMove({
      fen,
      historyLength: 0,
      elo: 1500,
      archetype: "universal",
      characterId: "marcus",
      preferredFamilies: ["sicilian"],
      useBook: false,
    });
    const game = new Chess(fen);
    const played = game.move({
      from: chosen.uci.slice(0, 2),
      to: chosen.uci.slice(2, 4),
      promotion: chosen.uci.length > 4 ? chosen.uci[4] : undefined,
    });
    assert.ok(played);
    assert.equal(chosen.source === "book", false);
  });
});
