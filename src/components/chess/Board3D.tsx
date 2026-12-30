"use client";

import { useEffect, useRef } from "react";
import type { Color, PieceSymbol, Square } from "chess.js";
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BackSide,
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color as ThreeColor,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Raycaster,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import {
  cameraSide,
  squareToWorld,
  worldToSquare,
  type BoardMode,
  type BoardOrientation,
} from "@/lib/chess/board-view";
import { createPieceKit, createPieceMesh } from "@/components/chess/piece-models";
import { useAppearance } from "@/components/customize/AppearanceProvider";
import { BoardEffects } from "@/components/chess/BoardEffects";
import { boardById, cameraPresetById, materialById, pieceSetById } from "@/lib/customize/catalog";
import { persistAppearance } from "@/components/customize/AppearanceProvider";
import { boardTextureUrl } from "@/lib/customize/textures";
import { TextureLoader } from "three";

export type BoardPiece = {
  id: string;
  square: Square;
  type: PieceSymbol;
  color: Color;
};

type Board3DProps = {
  pieces: BoardPiece[];
  selected: Square | null;
  targets: Square[];
  lastMove: { from: Square; to: Square } | null;
  captureSquare: Square | null;
  checkSquare: Square | null;
  mate: boolean;
  mateLabel: string;
  orientation: BoardOrientation;
  mode: Extract<BoardMode, "3d" | "hybrid">;
  canPick: (square: Square) => boolean;
  onSquare: (square: Square) => void;
  onDrop: (from: Square, to: Square) => void;
};

type AnimPiece = {
  id: string;
  square: Square;
  type: PieceSymbol;
  color: Color;
  group: Group;
  from: Vector3;
  to: Vector3;
  started: number;
};

const MOVE_MS = 280;
const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

function ease(t: number) {
  return 1 - (1 - t) ** 3;
}

function makeLabel(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    context.clearRect(0, 0, 64, 64);
    context.fillStyle = "#f4ead8";
    context.font = "700 40px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 32, 34);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const mesh = new Mesh(new PlaneGeometry(0.34, 0.34), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.userData.texture = texture;
  return mesh;
}

export function Board3D({
  pieces,
  selected,
  targets,
  lastMove,
  captureSquare,
  checkSquare,
  mate,
  mateLabel,
  orientation,
  mode,
  canPick,
  onSquare,
  onDrop,
}: Board3DProps) {
  const appearance = useAppearance();
  const hostRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({
    pieces,
    selected,
    targets,
    lastMove,
    checkSquare,
    orientation,
    mode,
    canPick,
    onSquare,
    onDrop,
    appearance,
  });
  useEffect(() => {
    propsRef.current = {
      pieces,
      selected,
      targets,
      lastMove,
      checkSquare,
      orientation,
      mode,
      canPick,
      onSquare,
      onDrop,
      appearance,
    };
  });

  const apiRef = useRef<{
    sync: () => void;
    setCamera: (next: {
      theta?: number;
      phi?: number;
      radius?: number;
      reset?: boolean;
      thetaAbs?: number;
      phiAbs?: number;
      radiusAbs?: number;
    }) => void;
    readCamera: () => { theta: number; phi: number; radius: number };
  } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const mobile = window.matchMedia("(max-width: 720px)").matches;
    const scene = new Scene();
    scene.background = new ThreeColor("#efe6d6");

    const camera = new PerspectiveCamera(36, 1, 0.1, 60);
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: !mobile,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      host.textContent = "Объёмная доска недоступна в этом браузере. Переключитесь на 2D.";
      return;
    }
    const startQuality = propsRef.current.appearance.qualityId;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, startQuality === "low" ? 1 : startQuality === "high" ? 2 : mobile ? 1.25 : 1.5),
    );
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = startQuality !== "low";
    renderer.shadowMap.type = PCFShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.setAttribute("aria-label", "Объёмная шахматная доска");
    host.appendChild(renderer.domElement);

    const ambient = new AmbientLight("#fff6ea", 0.38);
    const hemi = new HemisphereLight("#fff8ee", "#6a5644", 0.62);
    scene.add(ambient);
    scene.add(hemi);
    const key = new DirectionalLight("#fff1dc", 2.35);
    key.position.set(5.2, 9.4, 4.6);
    key.castShadow = true;
    key.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 28;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    key.shadow.bias = -0.0007;
    scene.add(key);
    const fill = new DirectionalLight("#d5e3ff", 0.42);
    fill.position.set(-5.4, 3.6, -3.2);
    scene.add(fill);
    const rim = new DirectionalLight("#ffe7c8", 0.28);
    rim.position.set(0, 3, -6);
    scene.add(rim);

    function applyLighting(id: string) {
      if (id === "warm") {
        ambient.intensity = 0.32;
        key.intensity = 2.6;
        key.color.set("#ffd7a8");
        fill.intensity = 0.28;
      } else if (id === "cool") {
        ambient.intensity = 0.4;
        key.intensity = 1.8;
        key.color.set("#e7f2ff");
        fill.intensity = 0.7;
      } else if (id === "dramatic") {
        ambient.intensity = 0.16;
        key.intensity = 3.1;
        key.color.set("#fff1dc");
        fill.intensity = 0.18;
      } else if (id === "soft") {
        ambient.intensity = 0.62;
        key.intensity = 1.4;
        key.color.set("#fff6ea");
        fill.intensity = 0.5;
      } else {
        ambient.intensity = 0.38;
        key.intensity = 2.35;
        key.color.set("#fff1dc");
        fill.intensity = 0.42;
      }
    }
    applyLighting(propsRef.current.appearance.lightingId);

    const board = new Group();
    scene.add(board);

    const lightSquare = new MeshStandardMaterial({ color: "#edd7b0", roughness: 0.48, metalness: 0.04 });
    const darkSquare = new MeshStandardMaterial({ color: "#8a5532", roughness: 0.46, metalness: 0.06 });
    const hybridLight = new MeshStandardMaterial({ color: "#efe6d4", roughness: 0.58, metalness: 0.02 });
    const hybridDark = new MeshStandardMaterial({ color: "#4f7a64", roughness: 0.54, metalness: 0.03 });
    const frameMaterial = new MeshStandardMaterial({ color: "#4a301f", roughness: 0.42, metalness: 0.1 });
    const textureLoader = new TextureLoader();
    const textureCache = new Map<string, ReturnType<TextureLoader["load"]>>();
    let activeSilhouette = pieceSetById(propsRef.current.appearance.pieceSetId).silhouette;
    const squareGeometry = new BoxGeometry(1, 0.16, 1);
    const frameGeometry = new BoxGeometry(9.2, 0.3, 9.2);
    const boardFrame = new Mesh(frameGeometry, frameMaterial);
    boardFrame.position.y = -0.17;
    boardFrame.receiveShadow = true;
    boardFrame.castShadow = true;
    board.add(boardFrame);

    const squares = new Map<Square, Mesh>();
    for (let file = 0; file < 8; file += 1) {
      for (let rank = 1; rank <= 8; rank += 1) {
        const square = `${FILES[file]}${rank}` as Square;
        const dark = (file + rank) % 2 === 1;
        const mesh = new Mesh(squareGeometry, (dark ? darkSquare : lightSquare).clone());
        const point = squareToWorld(square);
        mesh.position.set(point.x, -0.02, point.z);
        mesh.receiveShadow = true;
        mesh.userData.square = square;
        board.add(mesh);
        squares.set(square, mesh);
      }
    }

    const highlightGeometry = new BoxGeometry(0.96, 0.025, 0.96);
    const lastMaterial = new MeshStandardMaterial({
      color: "#e0b84a",
      transparent: true,
      opacity: 0.62,
      roughness: 0.35,
    });
    const selectMaterial = new MeshStandardMaterial({
      color: "#1f7a5c",
      transparent: true,
      opacity: 0.46,
      roughness: 0.35,
    });
    const checkMaterial = new MeshStandardMaterial({
      color: "#b55238",
      transparent: true,
      opacity: 0.55,
      roughness: 0.35,
    });
    const targetMaterial = new MeshBasicMaterial({
      color: "#f6edd8",
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const captureMaterial = new MeshBasicMaterial({
      color: "#f0c45a",
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const targetGeometry = new CircleGeometry(0.16, 20);
    const captureGeometry = new RingGeometry(0.32, 0.44, 24);
    const marks = new Group();
    board.add(marks);
    const labels = new Group();
    board.add(labels);

    const whiteMaterial = new MeshPhysicalMaterial({
      color: "#f7f1e6",
      roughness: 0.28,
      metalness: 0.03,
      clearcoat: 0.7,
      clearcoatRoughness: 0.22,
    });
    const whiteOutline = new MeshBasicMaterial({ color: "#1c2421", side: BackSide });
    const blackOutline = new MeshBasicMaterial({ color: "#f7f1e6", side: BackSide });

    function dressPiece(group: Group, color: Color) {
      const outlineMaterial = color === "w" ? whiteOutline : blackOutline;
      const meshes: Mesh[] = [];
      group.traverse((node) => {
        if (node instanceof Mesh && !node.userData.outline) meshes.push(node);
      });
      for (const mesh of meshes) {
        const outline = new Mesh(mesh.geometry, outlineMaterial);
        outline.position.copy(mesh.position);
        outline.rotation.copy(mesh.rotation);
        outline.scale.copy(mesh.scale).multiplyScalar(1.06);
        outline.userData.outline = true;
        outline.raycast = () => {};
        mesh.parent?.add(outline);
      }
      return group;
    }
    const blackMaterial = new MeshPhysicalMaterial({
      color: "#241e1b",
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28,
    });
    const segmentsFor = (quality: string) => (quality === "low" ? 12 : quality === "high" ? (mobile ? 20 : 32) : mobile ? 16 : 24);
    let activeQuality = propsRef.current.appearance.qualityId;
    let kit = createPieceKit(segmentsFor(activeQuality), activeSilhouette);
    const pieceRoot = new Group();
    board.add(pieceRoot);
    const live = new Map<string, AnimPiece>();

    const cameraState = {
      theta: cameraSide(propsRef.current.orientation),
      phi: propsRef.current.mode === "hybrid" ? 0.5 : 0.7,
      radius: propsRef.current.mode === "hybrid" ? 15.6 : 16.2,
    };

    let raf = 0;
    let running = true;
    let renders = 0;
    let frameTotal = 0;
    let heldId: string | null = null;
    let labeledOrientation: BoardOrientation | null = null;

    function invalidate() {
      if (!running || raf) return;
      raf = requestAnimationFrame(render);
    }

    function applySquareTheme() {
      const current = propsRef.current.appearance;
      const board = boardById(current.boardId);
      const pieces = pieceSetById(current.pieceSetId);
      const boardFinish = materialById(current.boardMaterialId);
      const pieceFinish = materialById(current.pieceMaterialId);
      frameMaterial.color.set(board.frame);
      whiteMaterial.color.set(current.colors.whitePiece);
      blackMaterial.color.set(current.colors.blackPiece);
      whiteMaterial.roughness = pieceFinish.roughness ?? pieces.roughness;
      blackMaterial.roughness = pieceFinish.roughness ?? pieces.roughness;
      whiteMaterial.metalness = pieceFinish.metalness ?? pieces.metalness;
      blackMaterial.metalness = pieceFinish.metalness ?? pieces.metalness;
      whiteMaterial.clearcoat = pieceFinish.clearcoat;
      blackMaterial.clearcoat = pieceFinish.clearcoat;
      whiteMaterial.opacity = pieceFinish.opacity;
      blackMaterial.opacity = pieceFinish.opacity;
      whiteMaterial.transparent = pieceFinish.opacity < 1;
      blackMaterial.transparent = pieceFinish.opacity < 1;
      whiteMaterial.emissive.set(pieceFinish.emissive);
      blackMaterial.emissive.set(pieceFinish.emissive);
      whiteMaterial.emissiveIntensity = pieceFinish.emissive === "#000000" ? 0 : 0.28;
      blackMaterial.emissiveIntensity = pieceFinish.emissive === "#000000" ? 0 : 0.28;
      lastMaterial.color.set(current.colors.lastMove);
      selectMaterial.color.set(current.colors.highlight);
      checkMaterial.color.set(current.colors.check);
      for (const [square, mesh] of squares) {
        const file = square.charCodeAt(0) - 97;
        const rank = Number(square[1]);
        const dark = (file + rank) % 2 === 1;
        const hybrid = propsRef.current.mode === "hybrid";
        const material = mesh.material as MeshStandardMaterial;
        const color = dark ? current.colors.dark : current.colors.light;
        material.color.set(color);
        const roughness = boardFinish.roughness ?? board.roughness;
        material.roughness = hybrid ? Math.min(0.72, roughness + 0.08) : roughness;
        material.metalness = boardFinish.metalness ?? board.metalness;
        material.transparent = boardFinish.opacity < 1;
        material.opacity = boardFinish.id === "auto" ? 1 : Math.max(0.78, boardFinish.opacity);
        material.emissive.set(boardFinish.emissive);
        material.emissiveIntensity = boardFinish.emissive === "#000000" ? 0 : 0.16;
        const url = boardTextureUrl(board.pattern, color, file * 8 + rank, mobile ? 96 : 160);
        if (url) {
          let texture = textureCache.get(url);
          if (!texture) {
            texture = textureLoader.load(url, () => invalidate());
            texture.colorSpace = SRGBColorSpace;
            textureCache.set(url, texture);
          }
          material.map = texture;
        }
      }
    }

    function placeCamera() {
      const { theta, phi, radius } = cameraState;
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta),
      );
      camera.lookAt(0, 0.08, Math.cos(theta) * 0.2);
    }

    function clearGroup(group: Group) {
      for (const child of [...group.children]) {
        group.remove(child);
        if (child instanceof Mesh) {
          const texture = child.userData.texture as CanvasTexture | undefined;
          texture?.dispose();
          const material = child.material;
          if (material instanceof MeshBasicMaterial && material.map) material.dispose();
          if (child.geometry !== highlightGeometry && child.geometry !== targetGeometry && child.geometry !== captureGeometry) {
            child.geometry.dispose();
          }
        }
      }
    }

    function addMark(square: Square, material: MeshStandardMaterial, y = 0.08) {
      const point = squareToWorld(square);
      const mesh = new Mesh(highlightGeometry, material);
      mesh.position.set(point.x, y, point.z);
      marks.add(mesh);
    }

    function syncLabels() {
      if (labeledOrientation === propsRef.current.orientation) return;
      labeledOrientation = propsRef.current.orientation;
      clearGroup(labels);
      const blackView = labeledOrientation === "black";
      const nearZ = blackView ? -4.28 : 4.28;
      const leftX = blackView ? 4.28 : -4.28;
      for (let index = 0; index < 8; index += 1) {
        const file = makeLabel(FILES[index]);
        file.position.set(index - 3.5, 0.02, nearZ);
        labels.add(file);
        const rank = makeLabel(String(blackView ? index + 1 : 8 - index));
        const rankSquare = `${blackView ? "h" : "a"}${blackView ? index + 1 : 8 - index}` as Square;
        rank.position.set(leftX, 0.02, squareToWorld(rankSquare).z);
        labels.add(rank);
      }
    }

    function syncMarks() {
      for (const child of [...marks.children]) marks.remove(child);
      const current = propsRef.current;
      if (current.lastMove) {
        addMark(current.lastMove.from, lastMaterial);
        addMark(current.lastMove.to, lastMaterial);
      }
      if (current.selected) addMark(current.selected, selectMaterial, 0.085);
      if (current.checkSquare) addMark(current.checkSquare, checkMaterial, 0.09);
      for (const square of current.targets) {
        const point = squareToWorld(square);
        const occupied = current.pieces.some((piece) => piece.square === square);
        const mesh = new Mesh(occupied ? captureGeometry : targetGeometry, occupied ? captureMaterial : targetMaterial);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(point.x, 0.11, point.z);
        mesh.renderOrder = 2;
        marks.add(mesh);
      }
    }

    function pieceAt(square: Square) {
      for (const piece of live.values()) {
        if (piece.square === square) return piece;
      }
      return null;
    }

    function returnPiece(piece: AnimPiece) {
      const point = squareToWorld(piece.square);
      piece.from = piece.group.position.clone();
      piece.to = new Vector3(point.x, 0.06, point.z);
      piece.started = performance.now();
    }

    function syncPieces() {
      const now = performance.now();
      const seen = new Set<string>();
      for (const piece of propsRef.current.pieces) {
        seen.add(piece.id);
        const point = squareToWorld(piece.square);
        const target = new Vector3(point.x, 0.06, point.z);
        const existing = live.get(piece.id);
        if (!existing) {
          const group = dressPiece(
            createPieceMesh(
              piece.type,
              piece.color,
              kit,
              piece.color === "w" ? whiteMaterial : blackMaterial,
            ),
            piece.color,
          );
          group.position.copy(target);
          group.userData.square = piece.square;
          pieceRoot.add(group);
          live.set(piece.id, {
            id: piece.id,
            square: piece.square,
            type: piece.type,
            color: piece.color,
            group,
            from: target.clone(),
            to: target.clone(),
            started: now,
          });
          continue;
        }
        if (existing.type !== piece.type) {
          pieceRoot.remove(existing.group);
          const group = dressPiece(
            createPieceMesh(
              piece.type,
              piece.color,
              kit,
              piece.color === "w" ? whiteMaterial : blackMaterial,
            ),
            piece.color,
          );
          group.position.copy(existing.group.position);
          pieceRoot.add(group);
          existing.group = group;
          existing.type = piece.type;
        }
        if (existing.id === heldId) {
          existing.square = piece.square;
          existing.group.userData.square = piece.square;
          continue;
        }
        if (existing.square !== piece.square) {
          existing.from = existing.group.position.clone();
          existing.to = target;
          existing.started = now;
          existing.square = piece.square;
          existing.group.userData.square = piece.square;
        } else if (existing.group.position.distanceTo(target) > 0.02) {
          returnPiece(existing);
        }
      }
      for (const [id, piece] of live) {
        if (seen.has(id)) continue;
        pieceRoot.remove(piece.group);
        live.delete(id);
      }
    }

    function needsAnimation(now: number) {
      for (const piece of live.values()) {
        if (now - piece.started < MOVE_MS && piece.from.distanceTo(piece.to) > 0.001) return true;
      }
      return false;
    }

    function render(now: number) {
      raf = 0;
      if (!running) return;
      const started = performance.now();
      const moving = needsAnimation(now);
      for (const piece of live.values()) {
        if (piece.id === heldId) continue;
        const t = Math.min(1, (now - piece.started) / MOVE_MS);
        if (t < 1) {
          piece.group.position.lerpVectors(piece.from, piece.to, ease(t));
          piece.group.position.y = 0.06 + Math.sin(t * Math.PI) * 0.22;
        } else {
          piece.group.position.copy(piece.to);
        }
      }
      placeCamera();
      renderer.render(scene, camera);
      const frameMs = performance.now() - started;
      renders += 1;
      frameTotal += frameMs;
      renderer.domElement.dataset.frameMs = (frameTotal / renders).toFixed(1);
      renderer.domElement.dataset.renders = String(renders);
      if (moving) invalidate();
    }

    const root = host;
    function resize() {
      const width = root.clientWidth || 1;
      const height = root.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      invalidate();
    }

    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const boardPlane = new Plane(new Vector3(0, 1, 0), -0.06);

    function squareFromEvent(event: PointerEvent, ignoreId?: string | null): Square | null {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pieceRoot.children, true);
      for (const hit of hits) {
        let object = hit.object;
        while (object && !object.userData.square && object.parent) object = object.parent;
        if (!object?.userData.square) continue;
        const owner = [...live.values()].find((piece) => piece.group === object);
        if (ignoreId && owner?.id === ignoreId) continue;
        return object.userData.square as Square;
      }
      const point = new Vector3();
      if (!raycaster.ray.intersectPlane(boardPlane, point)) return null;
      return worldToSquare(point.x, point.z);
    }

    function pointFromEvent(event: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const point = new Vector3();
      if (!raycaster.ray.intersectPlane(boardPlane, point)) return null;
      return point;
    }

    const drag = {
      pointerId: -1,
      from: null as Square | null,
      orbit: false,
      moved: false,
      x: 0,
      y: 0,
      pinch: 0,
    };

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === "touch" && drag.pointerId !== -1) return;
      const square = squareFromEvent(event);
      drag.pointerId = event.pointerId;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.moved = false;
      drag.from = square && propsRef.current.canPick(square) ? square : null;
      drag.orbit = propsRef.current.mode === "3d" && !drag.from;
      renderer.domElement.setPointerCapture(event.pointerId);
      if (drag.from) propsRef.current.onSquare(drag.from);
      invalidate();
    }

    function onPointerMove(event: PointerEvent) {
      if (drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) drag.moved = true;
      if (drag.from && drag.moved) {
        if (!heldId) heldId = pieceAt(drag.from)?.id ?? null;
        const piece = heldId ? live.get(heldId) : null;
        const point = pointFromEvent(event);
        if (piece && point) {
          piece.group.position.set(point.x, 0.42, point.z);
          invalidate();
        }
        return;
      }
      if (!drag.orbit || propsRef.current.mode !== "3d") return;
      cameraState.theta -= dx * 0.008;
      cameraState.phi = Math.min(1.22, Math.max(0.28, cameraState.phi + dy * 0.006));
      drag.x = event.clientX;
      drag.y = event.clientY;
      invalidate();
    }

    function finishDrag(event: PointerEvent) {
      if (drag.pointerId !== event.pointerId) return;
      const from = drag.from;
      const moved = drag.moved;
      const held = heldId ? live.get(heldId) : null;
      drag.pointerId = -1;
      drag.from = null;
      drag.orbit = false;
      heldId = null;
      if (!from) {
        if (!moved) {
          const square = squareFromEvent(event);
          if (square) propsRef.current.onSquare(square);
        }
        invalidate();
        return;
      }
      if (!moved) {
        if (held) returnPiece(held);
        invalidate();
        return;
      }
      const to = squareFromEvent(event, held?.id);
      if (to && to !== from) propsRef.current.onDrop(from, to);
      else if (held) returnPiece(held);
      invalidate();
    }

    function onWheel(event: WheelEvent) {
      event.preventDefault();
      cameraState.radius = Math.min(18.5, Math.max(7.4, cameraState.radius + event.deltaY * 0.01));
      invalidate();
    }

    function onTouchMove(event: TouchEvent) {
      if (event.touches.length !== 2) return;
      event.preventDefault();
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      const distance = Math.hypot(dx, dy);
      if (drag.pinch) {
        cameraState.radius = Math.min(18.5, Math.max(7.4, cameraState.radius + (drag.pinch - distance) * 0.02));
        invalidate();
      }
      drag.pinch = distance;
    }

    function onTouchEnd(event: TouchEvent) {
      if (event.touches.length < 2) drag.pinch = 0;
    }

    apiRef.current = {
      sync() {
        const nextSilhouette = pieceSetById(propsRef.current.appearance.pieceSetId).silhouette;
        const nextQuality = propsRef.current.appearance.qualityId;
        if (nextSilhouette !== activeSilhouette || nextQuality !== activeQuality) {
          activeSilhouette = nextSilhouette;
          activeQuality = nextQuality;
          for (const piece of live.values()) pieceRoot.remove(piece.group);
          live.clear();
          kit.dispose();
          kit = createPieceKit(segmentsFor(activeQuality), activeSilhouette);
        }
        applyLighting(propsRef.current.appearance.lightingId);
        const quality = propsRef.current.appearance.qualityId;
        const pixelCap = quality === "low" ? 1 : quality === "high" ? 2 : mobile ? 1.25 : 1.5;
        const nextRatio = Math.min(window.devicePixelRatio || 1, pixelCap);
        renderer.shadowMap.enabled = quality !== "low";
        key.castShadow = quality !== "low";
        if (renderer.getPixelRatio() !== nextRatio) {
          renderer.setPixelRatio(nextRatio);
          resize();
        }
        applySquareTheme();
        syncLabels();
        syncPieces();
        syncMarks();
        invalidate();
      },
      setCamera(next) {
        if (next.reset) {
          const saved = propsRef.current.appearance;
          const preset = cameraPresetById(saved.cameraPresetId);
          cameraState.theta = cameraSide(propsRef.current.orientation) + (saved.cameraTheta ?? preset.theta);
          cameraState.phi = saved.cameraPhi ?? (propsRef.current.mode === "hybrid" ? 0.5 : preset.phi);
          cameraState.radius = saved.cameraRadius ?? (propsRef.current.mode === "hybrid" ? 15.6 : preset.radius);
        } else if (next.thetaAbs !== undefined || next.phiAbs !== undefined || next.radiusAbs !== undefined) {
          if (next.thetaAbs !== undefined) cameraState.theta = next.thetaAbs;
          if (next.phiAbs !== undefined) cameraState.phi = next.phiAbs;
          if (next.radiusAbs !== undefined) cameraState.radius = next.radiusAbs;
        } else {
          if (next.theta) cameraState.theta += next.theta;
          if (next.phi) cameraState.phi = Math.min(1.22, Math.max(0.28, cameraState.phi + next.phi));
          if (next.radius) cameraState.radius = Math.min(18.5, Math.max(7.4, cameraState.radius + next.radius));
        }
        invalidate();
      },
      readCamera() {
        return { theta: cameraState.theta, phi: cameraState.phi, radius: cameraState.radius };
      },
    };

    applySquareTheme();
    syncLabels();
    syncPieces();
    syncMarks();
    resize();
    placeCamera();
    invalidate();

    const observer = new ResizeObserver(resize);
    observer.observe(root);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", finishDrag);
    renderer.domElement.addEventListener("pointercancel", finishDrag);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
    renderer.domElement.addEventListener("touchmove", onTouchMove, { passive: false });
    renderer.domElement.addEventListener("touchend", onTouchEnd);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", finishDrag);
      renderer.domElement.removeEventListener("pointercancel", finishDrag);
      renderer.domElement.removeEventListener("wheel", onWheel);
      renderer.domElement.removeEventListener("touchmove", onTouchMove);
      renderer.domElement.removeEventListener("touchend", onTouchEnd);
      clearGroup(labels);
      for (const texture of textureCache.values()) texture.dispose();
      kit.dispose();
      squareGeometry.dispose();
      frameGeometry.dispose();
      highlightGeometry.dispose();
      targetGeometry.dispose();
      captureGeometry.dispose();
      for (const mesh of squares.values()) (mesh.material as MeshStandardMaterial).dispose();
      lightSquare.dispose();
      darkSquare.dispose();
      hybridLight.dispose();
      hybridDark.dispose();
      whiteOutline.dispose();
      blackOutline.dispose();
      frameMaterial.dispose();
      lastMaterial.dispose();
      selectMaterial.dispose();
      checkMaterial.dispose();
      targetMaterial.dispose();
      captureMaterial.dispose();
      whiteMaterial.dispose();
      blackMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current?.sync();
  }, [pieces, selected, targets, lastMove, checkSquare, mode, orientation, appearance, appearance.pieceSetId]);

  useEffect(() => {
    apiRef.current?.setCamera({ reset: true });
  }, [orientation, mode, appearance.cameraPresetId, appearance.cameraTheta, appearance.cameraPhi, appearance.cameraRadius]);

  return (
    <div className="grid gap-2">
      <div className="relative">
        <div ref={hostRef} className="aspect-square w-full overflow-hidden rounded-[16px] bg-[#efe6d6]" />
        <BoardEffects
          orientation={orientation}
          lastMove={lastMove}
          captureSquare={captureSquare}
          checkSquare={checkSquare}
          mate={mate}
          mateLabel={mateLabel}
          moveEffectId={appearance.moveEffectId}
          captureEffectId={appearance.captureEffectId}
          checkEffectId={appearance.checkEffectId}
          mateEffectId={appearance.mateEffectId}
          environmentEffectId={appearance.environmentEffectId}
          intensity={appearance.qualityId === "low" ? Math.min(appearance.effectIntensity, 28) : appearance.effectIntensity}
          accent={appearance.colors.accent}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {mode === "3d" ? (
          <>
            <button type="button" className="btn btn-secondary" onClick={() => apiRef.current?.setCamera({ theta: -0.35 })}>
              Камера влево
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => apiRef.current?.setCamera({ theta: 0.35 })}>
              Камера вправо
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => apiRef.current?.setCamera({ phi: -0.12 })}>
              Выше
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => apiRef.current?.setCamera({ phi: 0.12 })}>
              Ниже
            </button>
          </>
        ) : null}
        <button type="button" className="btn btn-secondary" onClick={() => apiRef.current?.setCamera({ radius: -1.1 })}>
          Ближе
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => apiRef.current?.setCamera({ radius: 1.1 })}>
          Дальше
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => apiRef.current?.setCamera({ reset: true })}>
          Исходный вид
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            const view = apiRef.current?.readCamera();
            if (!view) return;
            void persistAppearance({
              ...appearance,
              cameraTheta: view.theta - cameraSide(orientation),
              cameraPhi: view.phi,
              cameraRadius: view.radius,
            });
          }}
        >
          Сохранить камеру
        </button>
      </div>
    </div>
  );
}
