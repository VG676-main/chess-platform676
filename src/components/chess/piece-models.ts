import {
  BoxGeometry,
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

function knightGeometry() {
  const shape = new Shape();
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
  dispose: () => void;
};

export function createPieceKit(segments: number): PieceKit {
  const geometries: Record<PieceSymbol, BufferGeometry> = {
    p: pawnGeometry(segments),
    r: rookGeometry(segments),
    b: bishopGeometry(segments),
    q: queenGeometry(segments),
    k: kingGeometry(segments),
    n: knightGeometry(),
  };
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

  if (type === "p") {
    addMesh(group, kit.pawnHead, material, 0.54);
  }

  if (type === "r") {
    for (let index = 0; index < 4; index += 1) {
      const merlon = addMesh(group, kit.merlon, material, 0.68);
      const angle = (index / 4) * Math.PI * 2 + Math.PI / 4;
      merlon.position.set(Math.cos(angle) * 0.2, 0.68, Math.sin(angle) * 0.2);
      merlon.rotation.y = -angle;
    }
  }

  if (type === "b") {
    const slit = addMesh(group, kit.slit, material, 0.66);
    slit.rotation.y = Math.PI / 5;
    addMesh(group, kit.pearl, material, 0.84);
  }

  if (type === "q") {
    for (let index = 0; index < 8; index += 1) {
      const pearl = addMesh(group, kit.pearl, material, 0.82);
      const angle = (index / 8) * Math.PI * 2;
      pearl.position.set(Math.cos(angle) * 0.13, 0.82, Math.sin(angle) * 0.13);
    }
    addMesh(group, kit.pearl, material, 0.88);
  }

  if (type === "k") {
    addMesh(group, kit.crossStem, material, 0.92);
    const arm = addMesh(group, kit.crossArm, material, 0.96);
    arm.rotation.z = Math.PI / 2;
  }

  if (type === "n") {
    const eye = addMesh(group, kit.eye, material, 0.5);
    eye.position.set(0.08, 0.5, 0.12);
    group.rotation.y = color === "w" ? Math.PI : 0;
    body.castShadow = true;
  }

  group.scale.setScalar(0.9);
  group.userData.piece = true;
  return group;
}
