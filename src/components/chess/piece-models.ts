import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  Shape,
  SphereGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
} from "three";
import type { PieceSymbol } from "chess.js";
import type { PieceSilhouette } from "@/lib/customize/catalog";

function lathe(points: Array<[number, number]>, segments: number) {
  return new LatheGeometry(
    points.map(([x, y]) => new Vector2(x, y)),
    segments,
  );
}

function pawnGeometry(segments: number) {
  return lathe(
    [
      [0.0, 0.0],
      [0.28, 0.0],
      [0.31, 0.025],
      [0.31, 0.055],
      [0.24, 0.08],
      [0.17, 0.12],
      [0.13, 0.2],
      [0.125, 0.3],
      [0.16, 0.34],
      [0.2, 0.37],
      [0.12, 0.4],
      [0.09, 0.44],
      [0.0, 0.44],
    ],
    segments,
  );
}

function rookGeometry(segments: number) {
  return lathe(
    [
      [0.0, 0.0],
      [0.32, 0.0],
      [0.35, 0.03],
      [0.35, 0.07],
      [0.26, 0.11],
      [0.2, 0.16],
      [0.185, 0.4],
      [0.22, 0.46],
      [0.27, 0.5],
      [0.27, 0.58],
      [0.2, 0.58],
      [0.0, 0.58],
    ],
    segments,
  );
}

function bishopGeometry(segments: number) {
  return lathe(
    [
      [0.0, 0.0],
      [0.3, 0.0],
      [0.33, 0.03],
      [0.33, 0.065],
      [0.24, 0.1],
      [0.16, 0.16],
      [0.135, 0.34],
      [0.18, 0.4],
      [0.2, 0.44],
      [0.12, 0.48],
      [0.15, 0.58],
      [0.12, 0.68],
      [0.06, 0.76],
      [0.0, 0.8],
    ],
    segments,
  );
}

function queenGeometry(segments: number) {
  return lathe(
    [
      [0.0, 0.0],
      [0.32, 0.0],
      [0.35, 0.03],
      [0.35, 0.07],
      [0.26, 0.11],
      [0.17, 0.18],
      [0.145, 0.4],
      [0.2, 0.48],
      [0.22, 0.54],
      [0.15, 0.58],
      [0.22, 0.66],
      [0.16, 0.72],
      [0.08, 0.76],
      [0.0, 0.78],
    ],
    segments,
  );
}

function kingGeometry(segments: number) {
  return lathe(
    [
      [0.0, 0.0],
      [0.33, 0.0],
      [0.36, 0.03],
      [0.36, 0.07],
      [0.27, 0.11],
      [0.18, 0.18],
      [0.155, 0.46],
      [0.22, 0.54],
      [0.24, 0.6],
      [0.16, 0.64],
      [0.18, 0.72],
      [0.1, 0.78],
      [0.0, 0.8],
    ],
    segments,
  );
}

function knightGeometry(silhouette: PieceSilhouette) {
  const shape = new Shape();
  if (silhouette === "dragon") {
    shape.moveTo(-0.18, 0.0);
    shape.lineTo(0.24, 0.0);
    shape.lineTo(0.2, 0.1);
    shape.quadraticCurveTo(0.34, 0.22, 0.42, 0.4);
    shape.lineTo(0.28, 0.46);
    shape.lineTo(0.34, 0.62);
    shape.lineTo(0.16, 0.54);
    shape.lineTo(0.08, 0.78);
    shape.lineTo(-0.02, 0.58);
    shape.quadraticCurveTo(-0.28, 0.5, -0.16, 0.28);
    shape.quadraticCurveTo(-0.3, 0.14, -0.18, 0.0);
    shape.closePath();
  } else if (silhouette === "samurai") {
    shape.moveTo(-0.16, 0.0);
    shape.lineTo(0.2, 0.0);
    shape.lineTo(0.18, 0.12);
    shape.quadraticCurveTo(0.3, 0.28, 0.26, 0.48);
    shape.lineTo(0.12, 0.44);
    shape.lineTo(0.16, 0.7);
    shape.lineTo(0.02, 0.62);
    shape.lineTo(-0.08, 0.78);
    shape.lineTo(-0.12, 0.56);
    shape.quadraticCurveTo(-0.3, 0.42, -0.16, 0.16);
    shape.closePath();
  } else if (silhouette === "cyber") {
    shape.moveTo(-0.18, 0.0);
    shape.lineTo(0.2, 0.0);
    shape.lineTo(0.22, 0.16);
    shape.lineTo(0.08, 0.22);
    shape.lineTo(0.28, 0.4);
    shape.lineTo(0.16, 0.52);
    shape.lineTo(0.2, 0.7);
    shape.lineTo(-0.02, 0.58);
    shape.lineTo(-0.18, 0.66);
    shape.lineTo(-0.12, 0.4);
    shape.lineTo(-0.24, 0.28);
    shape.lineTo(-0.14, 0.12);
    shape.closePath();
  } else if (silhouette === "shogun" || silhouette === "chinese") {
    shape.moveTo(-0.18, 0.0);
    shape.lineTo(0.22, 0.0);
    shape.lineTo(0.2, 0.14);
    shape.lineTo(0.32, 0.3);
    shape.lineTo(0.14, 0.4);
    shape.lineTo(0.2, 0.72);
    shape.lineTo(-0.02, 0.6);
    shape.lineTo(-0.16, 0.74);
    shape.lineTo(-0.12, 0.42);
    shape.lineTo(-0.26, 0.28);
    shape.closePath();
  } else if (silhouette === "darkfantasy" || silhouette === "gothic" || silhouette === "necromancer" || silhouette === "demon" || silhouette === "dynasty" || silhouette === "royal-black") {
    shape.moveTo(-0.16, 0.0);
    shape.lineTo(0.2, 0.0);
    shape.lineTo(0.24, 0.18);
    shape.lineTo(0.1, 0.26);
    shape.lineTo(0.34, 0.46);
    shape.lineTo(0.08, 0.5);
    shape.lineTo(0.14, 0.8);
    shape.lineTo(-0.1, 0.62);
    shape.lineTo(-0.24, 0.36);
    shape.closePath();
  } else if (silhouette === "angel" || silhouette === "floral" || silhouette === "porcelain" || silhouette === "byzantine" || silhouette === "modern" || silhouette === "elf" || silhouette === "renaissance" || silhouette === "zen" || silhouette === "pearl" || silhouette === "liquid" || silhouette === "sakura-piece" || silhouette === "lightfantasy" || silhouette === "ceramic" || silhouette === "organic" || silhouette === "mythology") {
    shape.moveTo(-0.18, 0.0);
    shape.lineTo(0.2, 0.0);
    shape.lineTo(0.22, 0.1);
    shape.quadraticCurveTo(0.08, 0.2, 0.14, 0.36);
    shape.quadraticCurveTo(0.34, 0.46, 0.24, 0.62);
    shape.lineTo(0.04, 0.56);
    shape.lineTo(-0.02, 0.78);
    shape.quadraticCurveTo(-0.18, 0.8, -0.14, 0.6);
    shape.quadraticCurveTo(-0.32, 0.46, -0.18, 0.28);
    shape.closePath();
  } else if (silhouette === "robotic" || silhouette === "holo" || silhouette === "neon-piece" || silhouette === "plasma" || silhouette === "scifi" || silhouette === "mechanical" || silhouette === "quantum") {
    shape.moveTo(-0.18, 0.0);
    shape.lineTo(0.2, 0.0);
    shape.lineTo(0.22, 0.16);
    shape.lineTo(0.08, 0.22);
    shape.lineTo(0.3, 0.42);
    shape.lineTo(0.12, 0.5);
    shape.lineTo(0.18, 0.74);
    shape.lineTo(-0.04, 0.6);
    shape.lineTo(-0.2, 0.68);
    shape.lineTo(-0.14, 0.38);
    shape.lineTo(-0.26, 0.24);
    shape.closePath();
  } else if (silhouette === "origami") {
    shape.moveTo(-0.16, 0.0);
    shape.lineTo(0.18, 0.0);
    shape.lineTo(0.22, 0.22);
    shape.lineTo(0.08, 0.3);
    shape.lineTo(0.26, 0.52);
    shape.lineTo(0.04, 0.46);
    shape.lineTo(0.1, 0.74);
    shape.lineTo(-0.12, 0.58);
    shape.lineTo(-0.22, 0.34);
    shape.lineTo(-0.1, 0.16);
    shape.closePath();
  } else if (silhouette === "minimal" || silhouette === "crystal" || silhouette === "ice-piece" || silhouette === "geometric" || silhouette === "diamond" || silhouette === "obsidian-piece" || silhouette === "glass-piece" || silhouette === "paper" || silhouette === "magic-piece" || silhouette === "black-metal" || silhouette === "minimal-classic") {
    shape.moveTo(-0.14, 0.0);
    shape.lineTo(0.16, 0.0);
    shape.lineTo(0.18, 0.18);
    shape.lineTo(0.3, 0.42);
    shape.lineTo(0.12, 0.5);
    shape.lineTo(0.08, 0.68);
    shape.lineTo(-0.08, 0.62);
    shape.lineTo(-0.18, 0.4);
    shape.lineTo(-0.12, 0.18);
    shape.closePath();
  } else if (silhouette === "imperial" || silhouette === "marble" || silhouette === "royal" || silhouette === "jade-piece" || silhouette === "luxury" || silhouette === "vintage" || silhouette === "medieval" || silhouette === "dwarven" || silhouette === "royal-classic" || silhouette === "gold-piece" || silhouette === "sculptural" || silhouette === "japanese" || silhouette === "royal-silver") {
    shape.moveTo(-0.22, 0.0);
    shape.lineTo(0.24, 0.0);
    shape.lineTo(0.26, 0.1);
    shape.quadraticCurveTo(0.1, 0.2, 0.16, 0.34);
    shape.quadraticCurveTo(0.36, 0.42, 0.32, 0.58);
    shape.quadraticCurveTo(0.16, 0.7, 0.02, 0.58);
    shape.lineTo(-0.04, 0.8);
    shape.quadraticCurveTo(-0.2, 0.84, -0.18, 0.64);
    shape.quadraticCurveTo(-0.36, 0.5, -0.2, 0.32);
    shape.quadraticCurveTo(-0.32, 0.16, -0.2, 0.04);
    shape.closePath();
  } else {
    shape.moveTo(-0.2, 0.0);
    shape.lineTo(0.22, 0.0);
    shape.lineTo(0.24, 0.08);
    shape.quadraticCurveTo(0.16, 0.14, 0.12, 0.24);
    shape.quadraticCurveTo(0.3, 0.34, 0.34, 0.46);
    shape.quadraticCurveTo(0.36, 0.56, 0.22, 0.58);
    shape.quadraticCurveTo(0.1, 0.6, 0.06, 0.52);
    shape.lineTo(0.0, 0.7);
    shape.quadraticCurveTo(-0.08, 0.8, -0.16, 0.7);
    shape.quadraticCurveTo(-0.12, 0.62, -0.2, 0.58);
    shape.quadraticCurveTo(-0.32, 0.5, -0.22, 0.38);
    shape.quadraticCurveTo(-0.3, 0.24, -0.18, 0.12);
    shape.closePath();
  }
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geometry.translate(0, 0.06, -0.1);
  geometry.rotateY(Math.PI / 2);
  return geometry;
}

export type PieceKit = {
  geometries: Record<PieceSymbol, BufferGeometry>;
  base: BufferGeometry;
  pawnHead: BufferGeometry;
  pearl: BufferGeometry;
  crossStem: BufferGeometry;
  crossArm: BufferGeometry;
  merlon: BufferGeometry;
  slit: BufferGeometry;
  eye: BufferGeometry;
  silhouette: PieceSilhouette;
  dispose: () => void;
};

function styledSegments(segments: number, silhouette: PieceSilhouette) {
  if (silhouette === "crystal" || silhouette === "origami" || silhouette === "ice-piece" || silhouette === "geometric" || silhouette === "diamond" || silhouette === "obsidian-piece") {
    return Math.max(6, Math.round(segments / 3));
  }
  if (silhouette === "cyber" || silhouette === "robotic" || silhouette === "holo" || silhouette === "neon-piece" || silhouette === "plasma") return 6;
  if (silhouette === "minimal" || silhouette === "darkfantasy" || silhouette === "gothic" || silhouette === "necromancer" || silhouette === "demon") return Math.max(8, Math.round(segments / 2));
  return segments;
}

function facetedBody(type: PieceSymbol, silhouette: PieceSilhouette) {
  const sides =
    silhouette === "origami" || silhouette === "geometric"
      ? 4
      : silhouette === "cyber" || silhouette === "robotic" || silhouette === "holo" || silhouette === "neon-piece" || silhouette === "plasma"
        ? 6
        : silhouette === "crystal" || silhouette === "ice-piece" || silhouette === "diamond"
          ? 5
          : silhouette === "darkfantasy" || silhouette === "gothic" || silhouette === "necromancer" || silhouette === "demon" || silhouette === "obsidian-piece"
            ? 8
            : 12;
  if (type === "p") {
    const body = new ConeGeometry(silhouette === "minimal" ? 0.16 : 0.2, silhouette === "minimal" ? 0.4 : 0.5, sides);
    body.translate(0, silhouette === "minimal" ? 0.2 : 0.25, 0);
    return body;
  }
  if (type === "r") {
    const body = new CylinderGeometry(0.2, 0.24, 0.62, sides);
    body.translate(0, 0.31, 0);
    return body;
  }
  if (type === "b") {
    const body = new ConeGeometry(0.2, 0.78, sides);
    body.translate(0, 0.39, 0);
    return body;
  }
  if (type === "q") {
    const body = new CylinderGeometry(0.1, 0.24, 0.72, sides);
    body.translate(0, 0.36, 0);
    return body;
  }
  const body = new CylinderGeometry(0.12, 0.25, 0.8, sides);
  body.translate(0, 0.4, 0);
  return body;
}

function usesFacetedBody(silhouette: PieceSilhouette) {
  return (
    silhouette === "crystal" ||
    silhouette === "origami" ||
    silhouette === "cyber" ||
    silhouette === "minimal" ||
    silhouette === "ice-piece" ||
    silhouette === "geometric" ||
    silhouette === "robotic" ||
    silhouette === "holo" ||
    silhouette === "darkfantasy" ||
    silhouette === "gothic" ||
    silhouette === "diamond" ||
    silhouette === "obsidian-piece" ||
    silhouette === "neon-piece" ||
    silhouette === "plasma" ||
    silhouette === "necromancer" ||
    silhouette === "demon" ||
    silhouette === "glass-piece" ||
    silhouette === "black-metal" ||
    silhouette === "scifi" ||
    silhouette === "mechanical" ||
    silhouette === "quantum" ||
    silhouette === "paper" ||
    silhouette === "magic-piece" ||
    silhouette === "royal-black"
  );
}

export function createPieceKit(segments: number, silhouette: PieceSilhouette = "staunton"): PieceKit {
  const detail = styledSegments(segments, silhouette);
  const tall =
    silhouette === "tournament" || silhouette === "modern" || silhouette === "angel" || silhouette === "gothic" || silhouette === "luxury" || silhouette === "elf"
      ? 1.14
      : silhouette === "marble" || silhouette === "jade-piece" || silhouette === "porcelain" || silhouette === "dwarven" || silhouette === "zen"
        ? 0.94
        : silhouette === "samurai" || silhouette === "shogun" || silhouette === "medieval"
          ? 0.96
          : silhouette === "royal" || silhouette === "chinese" || silhouette === "renaissance"
            ? 1.08
            : 1;
  const wide =
    silhouette === "imperial" || silhouette === "marble" || silhouette === "royal" || silhouette === "byzantine" || silhouette === "jade-piece" || silhouette === "dwarven" || silhouette === "vintage" || silhouette === "pearl"
      ? 1.12
      : silhouette === "dragon" || silhouette === "angel" || silhouette === "elf" || silhouette === "necromancer"
        ? 0.9
        : silhouette === "samurai" || silhouette === "shogun" || silhouette === "chinese" || silhouette === "medieval"
          ? 1.04
          : 1;
  const geometries: Record<PieceSymbol, BufferGeometry> = usesFacetedBody(silhouette)
    ? {
        p: facetedBody("p", silhouette),
        r: facetedBody("r", silhouette),
        b: facetedBody("b", silhouette),
        q: facetedBody("q", silhouette),
        k: facetedBody("k", silhouette),
        n: knightGeometry(silhouette),
      }
    : {
        p: pawnGeometry(detail),
        r: rookGeometry(detail),
        b: bishopGeometry(detail),
        q: queenGeometry(detail),
        k: kingGeometry(detail),
        n: knightGeometry(silhouette),
      };
  for (const geometry of Object.values(geometries)) geometry.scale(wide, tall, wide);
  const extras = {
    base: new CylinderGeometry(0.33, 0.35, 0.055, segments),
    pawnHead: new SphereGeometry(0.115, segments, Math.max(10, Math.round(segments / 2))),
    pearl: new SphereGeometry(0.042, 12, 10),
    crossStem: new CylinderGeometry(0.028, 0.028, 0.18, 10),
    crossArm: new CylinderGeometry(0.026, 0.026, 0.13, 10),
    merlon: new BoxGeometry(0.09, 0.1, 0.08),
    slit: new BoxGeometry(0.025, 0.16, 0.07),
    eye: new SphereGeometry(0.022, 8, 6),
  };
  return {
    geometries,
    silhouette,
    ...extras,
    dispose() {
      for (const geometry of Object.values(geometries)) geometry.dispose();
      for (const geometry of Object.values(extras)) geometry.dispose();
    },
  };
}

function addMesh(group: Group, geometry: BufferGeometry, material: Material, y = 0) {
  const mesh = new Mesh(geometry, material);
  mesh.position.y = y;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function createPieceMesh(
  type: PieceSymbol,
  color: "w" | "b",
  kit: PieceKit,
  material: Material,
) {
  const group = new Group();
  addMesh(group, kit.base, material, 0.028);
  const body = addMesh(group, kit.geometries[type], material, 0.05);

  const classic = !usesFacetedBody(kit.silhouette);

  if (type === "p" && classic) {
    addMesh(group, kit.pawnHead, material, 0.54);
  }

  if (type === "r") {
    for (let index = 0; index < 4; index += 1) {
      const merlon = addMesh(group, kit.merlon, material, classic ? 0.68 : 0.7);
      const angle = (index / 4) * Math.PI * 2 + Math.PI / 4;
      merlon.position.set(Math.cos(angle) * 0.16, classic ? 0.68 : 0.7, Math.sin(angle) * 0.16);
      merlon.rotation.y = -angle;
    }
  }

  if (type === "b" && classic) {
    const slit = addMesh(group, kit.slit, material, 0.66);
    slit.rotation.y = Math.PI / 5;
    addMesh(group, kit.pearl, material, 0.84);
  }

  if (type === "q" && classic) {
    for (let index = 0; index < 8; index += 1) {
      const pearl = addMesh(group, kit.pearl, material, 0.82);
      const angle = (index / 8) * Math.PI * 2;
      pearl.position.set(Math.cos(angle) * 0.13, 0.82, Math.sin(angle) * 0.13);
    }
    addMesh(group, kit.pearl, material, 0.88);
  }

  if (type === "k" && classic) {
    addMesh(group, kit.crossStem, material, 0.92);
    const arm = addMesh(group, kit.crossArm, material, 0.96);
    arm.rotation.z = Math.PI / 2;
  }

  if (type === "k" && !classic) {
    addMesh(group, kit.crossStem, material, kit.silhouette === "cyber" ? 0.98 : 0.9);
    if (kit.silhouette !== "cyber") {
      const arm = addMesh(group, kit.crossArm, material, 0.94);
      arm.rotation.z = Math.PI / 2;
    }
  }

  if (type === "q" && !classic) {
    const crown = addMesh(group, kit.pearl, material, 0.82);
    crown.scale.setScalar(kit.silhouette === "minimal" ? 1.8 : 2.4);
  }

  if (type === "n") {
    const eye = addMesh(group, kit.eye, material, 0.5);
    eye.position.set(0.08, 0.5, 0.12);
    group.rotation.y = color === "w" ? Math.PI : 0;
    body.castShadow = true;
  }

  if ((kit.silhouette === "samurai" || kit.silhouette === "shogun" || kit.silhouette === "chinese") && type !== "n") {
    const collar = addMesh(group, kit.base, material, type === "p" ? 0.36 : 0.48);
    collar.scale.set(kit.silhouette === "chinese" ? 1.05 : 0.86, 0.7, kit.silhouette === "chinese" ? 1.05 : 0.86);
  }

  if ((kit.silhouette === "angel" || kit.silhouette === "floral" || kit.silhouette === "elf" || kit.silhouette === "demon") && type !== "n") {
    const wing = addMesh(group, kit.crossArm, material, type === "p" ? 0.4 : 0.52);
    wing.rotation.z = Math.PI / 2;
    wing.scale.set(1.8, 1, 1);
  }

  if (kit.silhouette === "byzantine" && (type === "k" || type === "q")) {
    const dome = addMesh(group, kit.pearl, material, type === "k" ? 0.98 : 0.9);
    dome.scale.setScalar(2.6);
  }

  if ((kit.silhouette === "dragon" || kit.silhouette === "demon") && (type === "k" || type === "q")) {
    const horn = addMesh(group, kit.crossStem, material, type === "k" ? 0.98 : 0.9);
    horn.rotation.z = 0.55;
    horn.position.x = 0.08;
    const hornBack = addMesh(group, kit.crossStem, material, type === "k" ? 0.98 : 0.9);
    hornBack.rotation.z = -0.55;
    hornBack.position.x = -0.08;
  }

  if (type === "k" && (kit.silhouette === "cyber" || kit.silhouette === "robotic" || kit.silhouette === "holo" || kit.silhouette === "neon-piece" || kit.silhouette === "plasma")) {
    addMesh(group, kit.crossStem, material, 1.02);
  }

  if ((kit.silhouette === "dwarven" || kit.silhouette === "medieval") && type !== "n") {
    const band = addMesh(group, kit.base, material, type === "p" ? 0.34 : 0.46);
    band.scale.set(0.9, 0.8, 0.9);
  }

  if (kit.silhouette === "pearl" && type !== "n") {
    const gloss = addMesh(group, kit.pearl, material, type === "p" ? 0.5 : 0.7);
    gloss.scale.setScalar(1.6);
  }

  if (type === "q" && kit.silhouette === "imperial") {
    addMesh(group, kit.crossArm, material, 0.92);
  }

  if ((kit.silhouette === "crystal" || kit.silhouette === "ice-piece") && type !== "n" && type !== "p") {
    const facet = addMesh(group, kit.pearl, material, type === "k" ? 1.02 : 0.9);
    facet.scale.setScalar(1.4);
  }

  group.scale.setScalar(0.9);
  group.userData.piece = true;
  return group;
}
