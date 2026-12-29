import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Chess } from "chess.js";
import { nextAdaptiveElo } from "@/lib/bots/adaptive";
import { adaptiveCharacter, characterForElo, characters, getCharacter } from "@/lib/bots/characters";
import { listStrengthLevels, measuredElo, strengthSettings } from "@/lib/bots/strength";
import { bookMove, openingLines } from "@/lib/bots/openings";
import { tournaments } from "@/lib/bots/tournaments";

describe("bot catalog", () => {
  it("includes the required named opponents", () => {
    const required = [
      ["oliver", 400],
      ["leo", 800],
      ["victor", 1000],
      ["daniel", 1200],
      ["marcus", 1500],
      ["elena", 1750],
      ["sebastian", 2000],
      ["vladimir", 2200],
      ["legend", 2500],
      ["bobby-the-legend", 2900],
    ] as const;
    for (const [id, elo] of required) {
      const character = getCharacter(id);
      assert.equal(character?.targetElo, elo);
      if (id === "legend") assert.equal(character?.name, "Magnus King of Kings");
      if (id === "sebastian") assert.equal(character?.name, "King of LARP");
      if (id === "vladimir") assert.equal(character?.name, "Hikaru The Lightning");
      if (id === "vladimir") assert.equal(character?.roleTitle, "Тактический универсал");
      if (id === "legend") assert.equal(character?.roleTitle, "Универсал-практик");
      if (id === "bobby-the-legend") assert.equal(character?.roleTitle, "Классический стратег");
    }
    assert.deepEqual(
      characters.map((item) => item.targetElo),
      required.map((item) => item[1]),
    );
    assert.equal(getCharacter("tim"), null);
    assert.equal(getCharacter("nina"), null);
    assert.equal(adaptiveCharacter.name, "mirror?");
    assert.equal(getCharacter("mirror")?.name, "mirror?");
    assert.equal(characterForElo(1000).id === "mirror", false);
  });

  it("keeps the three expert bots on their stated openings", () => {
    const bobby = getCharacter("bobby-the-legend");
    assert.ok(bobby);
    const first = bookMove({
      fen: new Chess().fen(),
      historyLength: 0,
      elo: bobby.targetElo,
      archetype: bobby.archetype,
      characterId: bobby.id,
      preferredFamilies: bobby.openings,
      preferredLines: bobby.preferredLines,
      whiteFirstMove: bobby.whiteFirstMove,
      openingBonus: bobby.openingBonus,
    });
    assert.equal(first?.san, "e4");

    const najdorf = new Chess();
    najdorf.move("e4");
    const blackReply = bookMove({
      fen: najdorf.fen(),
      historyLength: 1,
      elo: bobby.targetElo,
      archetype: bobby.archetype,
      characterId: bobby.id,
      preferredFamilies: bobby.openings,
      preferredLines: bobby.preferredLines,
      whiteFirstMove: bobby.whiteFirstMove,
      openingBonus: bobby.openingBonus,
    });
    assert.equal(blackReply?.san, "c5");

    const kid = new Chess();
    kid.move("d4");
    const indianReply = bookMove({
      fen: kid.fen(),
      historyLength: 1,
      elo: bobby.targetElo,
      archetype: bobby.archetype,
      characterId: bobby.id,
      preferredFamilies: bobby.openings,
      preferredLines: bobby.preferredLines,
      openingBonus: bobby.openingBonus,
    });
    assert.equal(indianReply?.san, "Nf6");
  });

  it("keeps legal opening lines", () => {
    for (const line of openingLines) {
      const game = new Chess();
      for (const san of line.moves) {
        assert.ok(game.move(san), `${line.id} ${san}`);
      }
    }
  });

  it("keeps strength levels and published ratings in range", () => {
    const levels = listStrengthLevels(100);
    assert.equal(levels[0], 400);
    assert.equal(levels.at(-1), 2900);
    assert.equal(strengthSettings(800).limitStrength, false);
    assert.equal(strengthSettings(1750).limitStrength, true);
    assert.equal(strengthSettings(2900).uciElo, 2900);
    assert.equal(measuredElo(1000), 1000);
    assert.equal(measuredElo(2900), 2900);
    const ratings = characters.map((item) => measuredElo(item.targetElo));
    assert.equal(ratings.every((rating, index) => index === 0 || rating > ratings[index - 1]!), true);
  });

  it("moves adaptive strength only from the finished result", () => {
    assert.equal(nextAdaptiveElo({ current: 1000, botElo: 1000, outcome: "win" }), 1040);
    assert.equal(nextAdaptiveElo({ current: 1000, botElo: 1000, outcome: "loss" }), 960);
    assert.equal(nextAdaptiveElo({ current: 1000, botElo: 1000, outcome: "draw" }), 1000);
  });

  it("defines five tournament levels with rewards", () => {
    assert.deepEqual(
      tournaments.map((item) => item.id),
      ["beginner", "amateur", "advanced", "expert", "master"],
    );
    assert.equal(tournaments[0]?.stages[0]?.winsNeeded, 3);
  });
});
