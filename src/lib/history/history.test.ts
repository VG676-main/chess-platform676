import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Chess } from "chess.js";
import { buildPgn, outcomeForColor, replayPosition, START_FEN } from "@/lib/chess/pgn";
import { filterHistory, historyVisible, parseHistoryFilter } from "@/lib/history/filter";

describe("game history records", () => {
  it("builds PGN, keeps the final FEN, and replays from the start", () => {
    const moves = ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"];
    const startedAt = new Date("2026-12-30T00:00:00.000Z");
    const pgn = buildPgn({
      whiteName: "mira",
      blackName: "lev",
      result: "1-0",
      startedAt,
      startFen: START_FEN,
      moves,
    });
    assert.match(pgn, /\[White "mira"\]/);
    assert.match(pgn, /\[Black "lev"\]/);
    assert.match(pgn, /\[Result "1-0"\]/);
    assert.match(pgn, /1\. e4 e5 2\. Qh5 Nc6 3\. Bc4 Nf6 4\. Qxf7# 1-0/);

    const finalFen = replayPosition(START_FEN, moves, moves.length);
    const board = new Chess(START_FEN);
    for (const san of moves) board.move(san);
    assert.equal(finalFen, board.fen());
    assert.equal(replayPosition(START_FEN, moves, 0), START_FEN);
    assert.equal(replayPosition(START_FEN, moves, 1), replayPosition(START_FEN, ["e4"], 1));
    assert.equal(outcomeForColor("w", "1-0"), "win");
    assert.equal(outcomeForColor("b", "1-0"), "loss");
    assert.equal(outcomeForColor("b", "1/2-1/2"), "draw");

    const customStart = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
    const customPgn = buildPgn({
      whiteName: "mira",
      blackName: "Oliver",
      result: "1/2-1/2",
      startedAt,
      startFen: customStart,
      moves: ["e5", "Nf3"],
    });
    assert.match(customPgn, /\[SetUp "1"\]/);
    assert.match(customPgn, /\[FEN "rnbqkbnr\/pppppppp\/8\/8\/4P3\/8\/PPPP1PPP\/RNBQKBNR b KQkq - 0 1"\]/);
    assert.match(customPgn, /1\.\.\. e5 2\. Nf3 1\/2-1\/2/);
    assert.equal(replayPosition(customStart, ["e5", "Nf3"], 0), customStart);
  });

  it("filters by result, opponent, and source", () => {
    const games = [
      { outcome: "win" as const, opponentName: "Hikaru The Lightning", source: "bot" as const },
      { outcome: "loss" as const, opponentName: "mira", source: "match" as const },
      { outcome: "draw" as const, opponentName: "Bobby the Legend", source: "bot" as const },
    ];
    assert.equal(filterHistory(games, parseHistoryFilter({ outcome: "win" })).length, 1);
    assert.equal(filterHistory(games, parseHistoryFilter({ opponent: "hikaru" }))[0]?.opponentName, "Hikaru The Lightning");
    assert.equal(filterHistory(games, parseHistoryFilter({ source: "match" })).length, 1);
    assert.equal(filterHistory(games, parseHistoryFilter({ outcome: "loss", source: "bot" })).length, 0);
  });

  it("hides another player's history when privacy settings require it", () => {
    assert.equal(historyVisible({ isOwner: true, profileVisibility: "private", showGameHistory: false }), true);
    assert.equal(historyVisible({ isOwner: false, profileVisibility: "private", showGameHistory: true }), false);
    assert.equal(historyVisible({ isOwner: false, profileVisibility: "public", showGameHistory: false }), false);
    assert.equal(historyVisible({ isOwner: false, profileVisibility: "public", showGameHistory: true }), true);
  });
});
