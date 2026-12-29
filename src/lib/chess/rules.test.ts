import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createGame,
  getOutcome,
  legalTargets,
  tryMove,
} from "./rules";

describe("chess rules via chess.js", () => {
  it("allows a legal pawn move and rejects an illegal leap", () => {
    const game = createGame();
    assert.equal(tryMove(game, "e2", "e4").ok, true);
    const illegal = createGame();
    assert.deepEqual(tryMove(illegal, "e2", "e5"), {
      ok: false,
      reason: "illegal",
    });
  });

  it("castles kingside and queenside for both colors", () => {
    const white = createGame("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    assert.equal(tryMove(white, "e1", "g1").ok, true);
    assert.equal(white.get("g1")?.type, "k");
    assert.equal(white.get("f1")?.type, "r");

    const whiteQueen = createGame("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    assert.equal(tryMove(whiteQueen, "e1", "c1").ok, true);
    assert.equal(whiteQueen.get("c1")?.type, "k");
    assert.equal(whiteQueen.get("d1")?.type, "r");

    const black = createGame("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1");
    assert.equal(tryMove(black, "e8", "g8").ok, true);
    assert.equal(black.get("g8")?.type, "k");
    assert.equal(black.get("f8")?.type, "r");

    const blackQueen = createGame("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1");
    assert.equal(tryMove(blackQueen, "e8", "c8").ok, true);
    assert.equal(blackQueen.get("c8")?.type, "k");
    assert.equal(blackQueen.get("d8")?.type, "r");
  });

  it("rejects castling out of, through, or into check", () => {
    const outOfCheck = createGame("r3k2r/8/8/8/8/8/4r3/R3K2R w KQkq - 0 1");
    assert.equal(tryMove(outOfCheck, "e1", "g1").ok, false);

    const throughCheck = createGame("r3k2r/8/8/8/8/5r2/8/R3K2R w KQkq - 0 1");
    assert.equal(tryMove(throughCheck, "e1", "g1").ok, false);

    const intoCheck = createGame("r3k2r/8/8/8/8/6r1/8/R3K2R w KQkq - 0 1");
    assert.equal(tryMove(intoCheck, "e1", "g1").ok, false);
  });

  it("plays en passant and rejects it after the right expires", () => {
    const game = createGame();
    for (const san of ["e4", "a6", "e5", "d5"]) {
      game.move(san);
    }
    assert.equal(tryMove(game, "e5", "d6").ok, true);
    assert.equal(game.get("d5"), undefined);
    assert.equal(game.get("d6")?.type, "p");

    const expired = createGame();
    for (const san of ["e4", "a6", "e5", "d5", "h4", "h5"]) {
      expired.move(san);
    }
    assert.equal(tryMove(expired, "e5", "d6").ok, false);
  });

  it("requires a promotion piece and promotes legally", () => {
    const game = createGame("8/P7/8/8/8/8/8/k6K w - - 0 1");
    assert.deepEqual(tryMove(game, "a7", "a8"), {
      ok: false,
      reason: "promotion-required",
    });
    assert.equal(tryMove(game, "a7", "a8", "n").ok, true);
    assert.equal(game.get("a8")?.type, "n");
  });

  it("detects check, checkmate, and stalemate", () => {
    const check = createGame("4k3/8/8/8/8/8/4R3/4K3 b - - 0 1");
    assert.equal(getOutcome(check).kind, "check");

    const mate = createGame();
    for (const san of ["f3", "e5", "g4", "Qh4"]) {
      mate.move(san);
    }
    assert.equal(getOutcome(mate).kind, "checkmate");

    const stale = createGame("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
    assert.equal(getOutcome(stale).kind, "stalemate");
  });

  it("rejects moves that leave the king in check", () => {
    const game = createGame("4k3/8/8/8/8/8/4r3/4K2R w K - 0 1");
    assert.equal(game.isCheck(), true);
    assert.equal(legalTargets(game, "h1").includes("h2"), false);
    assert.equal(tryMove(game, "h1", "h2").ok, false);
    assert.equal(tryMove(game, "e1", "d1").ok, true);
  });

  it("detects insufficient material, including same-colored bishops", () => {
    assert.equal(getOutcome(createGame("8/8/8/8/8/8/8/K6k w - - 0 1")).kind, "insufficient");
    assert.equal(getOutcome(createGame("8/8/8/8/8/8/8/KB5k w - - 0 1")).kind, "insufficient");
    assert.equal(
      getOutcome(createGame("8/8/8/8/8/8/2b5/KB5k w - - 0 1")).kind,
      "insufficient",
    );
    assert.notEqual(
      getOutcome(createGame("8/8/8/8/8/8/5b2/KB5k w - - 0 1")).kind,
      "insufficient",
    );
  });

  it("treats threefold as claimable and fivefold as an automatic draw", () => {
    const game = createGame();
    const cycle = ["Nf3", "Nf6", "Ng1", "Ng8"];
    for (let i = 0; i < 2; i += 1) {
      for (const san of cycle) game.move(san);
    }
    assert.equal(getOutcome(game).kind, "threefold");

    for (let i = 0; i < 2; i += 1) {
      for (const san of cycle) game.move(san);
    }
    assert.equal(getOutcome(game).kind, "fivefold");
  });

  it("treats 50 moves as claimable and 75 moves as automatic", () => {
    const fifty = createGame("4k3/8/8/8/8/8/4P3/4K3 w - - 100 80");
    assert.equal(getOutcome(fifty).kind, "fifty");

    const seventyFive = createGame("4k3/8/8/8/8/8/4P3/4K3 w - - 150 100");
    assert.equal(getOutcome(seventyFive).kind, "seventy-five");
  });
});
