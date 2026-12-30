import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { appearanceFromTheme, defaultAppearance, parseAppearance } from "./appearance";
import { backgrounds, boards, effects, materials, pieceSets, pieceTypes, themes } from "./catalog";
import { appearanceContrastIssues, contrastRatio, suggestedPieceColors } from "./contrast";

describe("customization catalog", () => {
  it("ships the full catalog counts with complete piece sets", () => {
    assert.equal(boards.length, 85);
    assert.equal(pieceSets.length, 60);
    assert.equal(backgrounds.length, 50);
    assert.equal(materials.length, 12);
    assert.equal(themes.length, 13);
    assert.ok(effects.some((item) => item.group === "move"));
    assert.ok(effects.some((item) => item.group === "capture"));
    assert.ok(effects.some((item) => item.group === "check"));
    assert.ok(effects.some((item) => item.group === "mate"));
    assert.ok(effects.some((item) => item.group === "environment"));
    assert.equal(new Set(boards.map((item) => item.pattern)).size, boards.length);
    assert.equal(new Set(pieceSets.map((item) => item.silhouette)).size, pieceSets.length);
    assert.equal(pieceTypes.length, 6);
  });

  it("keeps every theme on existing boards, pieces, and backgrounds", () => {
    for (const theme of themes) {
      assert.ok(boards.some((item) => item.id === theme.boardId), theme.id);
      assert.ok(pieceSets.some((item) => item.id === theme.pieceSetId), theme.id);
      assert.ok(backgrounds.some((item) => item.id === theme.backgroundId), theme.id);
    }
  });

  it("restores a saved combination and drops unknown ids", () => {
    const saved = appearanceFromTheme("sakura-dream");
    const restored = parseAppearance(JSON.parse(JSON.stringify(saved)));
    assert.equal(restored.boardId, "sakura");
    assert.equal(restored.pieceSetId, "samurai");
    assert.equal(restored.themeId, "sakura-dream");
    const repaired = parseAppearance({ boardId: "missing", pieceSetId: "missing", colors: { light: "red" } });
    assert.equal(repaired.boardId, defaultAppearance().boardId);
    assert.equal(repaired.colors.light, defaultAppearance().colors.light);
    assert.equal(repaired.boardMaterialId, "auto");
    assert.equal(repaired.moveEffectId, "smooth");
    assert.equal(repaired.environmentEffectId, "env-none");
    assert.equal(repaired.lightingId, "studio");
    assert.equal(repaired.qualityId, "balanced");
    assert.equal(repaired.soundMuted, false);
    assert.equal(repaired.soundPackId, "wood");
    const kept = parseAppearance({
      ...saved,
      boardId: "atlantis",
      pieceSetId: "quantum",
      boardMaterialId: "metallic",
      moveEffectId: "trail",
      captureEffectId: "petals",
      environmentEffectId: "snow",
      effectIntensity: 140,
      soundPackId: "glass",
      lightingId: "warm",
      qualityId: "low",
    });
    assert.equal(kept.boardId, "atlantis");
    assert.equal(kept.pieceSetId, "quantum");
    assert.equal(kept.boardMaterialId, "metallic");
    assert.equal(kept.moveEffectId, "trail");
    assert.equal(kept.captureEffectId, "petals");
    assert.equal(kept.environmentEffectId, "snow");
    assert.equal(kept.effectIntensity, 100);
    assert.equal(kept.soundPackId, "glass");
    assert.equal(kept.lightingId, "warm");
    assert.equal(kept.qualityId, "low");
  });

  it("warns when pieces blend into the board", () => {
    assert.ok(contrastRatio("#ffffff", "#111111") > 10);
    const issues = appearanceContrastIssues({
      light: "#f4f1ea",
      dark: "#efeae2",
      whitePiece: "#f7f3ea",
      blackPiece: "#f0ebe3",
    });
    assert.ok(issues.length > 0);
    const readable = appearanceContrastIssues({
      light: "#e6c99a",
      dark: "#8d5a32",
      whitePiece: "#f4efe4",
      blackPiece: "#2a2420",
    });
    assert.equal(readable.length, 0);
  });

  it("keeps default pieces readable on every catalog board", () => {
    for (const board of boards) {
      const issues = appearanceContrastIssues({
        light: board.light,
        dark: board.dark,
        whitePiece: "#f4efe4",
        blackPiece: "#2a2420",
      }).filter(
        (item) =>
          item.pair === "Белые фигуры на тёмных клетках" ||
          item.pair === "Чёрные фигуры на светлых клетках" ||
          item.pair === "Светлые и тёмные клетки",
      );
      assert.equal(issues.length, 0, board.id);
    }
  });

  it("migrates retired board colors and suggests a readable piece pair", () => {
    const restored = parseAppearance({
      boardId: "white-marble",
      colors: { light: "#f3efe8", dark: "#c5c0b8", whitePiece: "#f4efe4", blackPiece: "#2a2420" },
    });
    assert.equal(restored.colors.dark, "#8d8880");
    const suggested = suggestedPieceColors(
      { light: "#f4efe4", dark: "#8d5a32", whitePiece: "#f4efe4", blackPiece: "#f4efe4" },
      "#f4efe4",
      "#2a2420",
    );
    assert.notEqual(suggested.blackPiece, "#f4efe4");
    assert.ok(contrastRatio(suggested.blackPiece, "#f4efe4") >= 2.2);
    assert.ok(contrastRatio(suggested.whitePiece, "#8d5a32") >= 2.2);
  });
});
