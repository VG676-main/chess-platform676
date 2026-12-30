import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { appearanceFromTheme, defaultAppearance, parseAppearance } from "./appearance";
import { backgrounds, boards, pieceSets, pieceTypes, themes } from "./catalog";
import { appearanceContrastIssues, contrastRatio } from "./contrast";

describe("customization catalog", () => {
  it("ships the stage A counts with complete piece sets", () => {
    assert.equal(boards.length, 15);
    assert.equal(pieceSets.length, 10);
    assert.equal(backgrounds.length, 10);
    assert.equal(themes.length, 5);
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
});
