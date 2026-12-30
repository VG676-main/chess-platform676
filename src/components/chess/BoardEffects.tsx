"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Square } from "chess.js";

type Orientation = "white" | "black";

type Burst = {
  x: number;
  y: number;
  born: number;
  kind: string;
};

function cell(square: Square, orientation: Orientation) {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]);
  const col = orientation === "white" ? file : 7 - file;
  const row = orientation === "white" ? 8 - rank : rank - 1;
  return { x: (col + 0.5) / 8, y: (row + 0.5) / 8 };
}

function subscribeMotion(listener: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

function motionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function serverMotion() {
  return false;
}

export function BoardEffects({
  orientation,
  lastMove,
  captureSquare,
  checkSquare,
  mate,
  mateLabel,
  moveEffectId,
  captureEffectId,
  checkEffectId,
  mateEffectId,
  environmentEffectId,
  intensity,
  accent,
}: {
  orientation: Orientation;
  lastMove: { from: Square; to: Square } | null;
  captureSquare: Square | null;
  checkSquare: Square | null;
  mate: boolean;
  mateLabel: string;
  moveEffectId: string;
  captureEffectId: string;
  checkEffectId: string;
  mateEffectId: string;
  environmentEffectId: string;
  intensity: number;
  accent: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<Burst | null>(null);
  const moveFrom = lastMove?.from ?? null;
  const moveTo = lastMove?.to ?? null;
  const reduced = useSyncExternalStore(subscribeMotion, motionSnapshot, serverMotion);
  const strength = reduced ? 0 : Math.max(0, Math.min(100, intensity)) / 100;

  useEffect(() => {
    if (!moveTo || strength <= 0) {
      burstRef.current = null;
      return;
    }
    const target = captureSquare ?? moveTo;
    const point = cell(target, orientation);
    const kind = captureSquare ? captureEffectId : moveEffectId;
    if (kind === "none" || kind === "capture-none" || kind === "smooth") {
      burstRef.current = null;
      return;
    }
    burstRef.current = { x: point.x, y: point.y, born: performance.now(), kind };
  }, [moveFrom, moveTo, captureSquare, orientation, captureEffectId, moveEffectId, strength]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    let running = true;
    const particles = Array.from({ length: Math.round(18 + strength * 28) }, (_, index) => ({
      x: (index * 37) % 100 / 100,
      y: (index * 53) % 100 / 100,
      speed: 0.04 + (index % 5) * 0.012,
      size: 1.2 + (index % 4),
    }));

    const draw = (now: number) => {
      if (!running) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.clearRect(0, 0, width, height);
      if (strength > 0 && environmentEffectId !== "env-none") {
        const time = now / 1000;
        for (const particle of particles) {
          const fall = environmentEffectId === "rain" || environmentEffectId === "snow" || environmentEffectId === "env-petals" || environmentEffectId === "leaves" || environmentEffectId === "dust";
          const x = ((particle.x + (environmentEffectId === "rain" ? time * 0.02 : Math.sin(time + particle.x) * 0.01)) % 1) * width;
          const y = fall
            ? ((particle.y + time * particle.speed) % 1) * height
            : ((particle.y + Math.sin(time * particle.speed * 8 + particle.x) * 0.02 + 1) % 1) * height;
          ctx.globalAlpha = 0.25 + strength * 0.55;
          if (environmentEffectId === "rain") {
            ctx.strokeStyle = "rgba(180,210,230,0.8)";
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 2, y + 10);
            ctx.stroke();
          } else if (environmentEffectId === "fog" || environmentEffectId === "env-smoke") {
            ctx.fillStyle = environmentEffectId === "fog" ? "rgba(230,236,240,0.16)" : "rgba(80,80,86,0.16)";
            ctx.beginPath();
            ctx.ellipse(x, y, 28, 12, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (environmentEffectId === "runes") {
            ctx.fillStyle = accent;
            ctx.font = "14px serif";
            ctx.fillText(particle.x > 0.5 ? "✦" : "✧", x, y);
          } else if (environmentEffectId === "env-petals" || environmentEffectId === "leaves") {
            ctx.fillStyle = environmentEffectId === "leaves" ? "#c56a3a" : "#e7a0b4";
            ctx.beginPath();
            ctx.ellipse(x, y, 4, 2, time, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle =
              environmentEffectId === "fireflies" || environmentEffectId === "lights" || environmentEffectId === "sparks"
                ? "#f0d48a"
                : environmentEffectId === "stars"
                  ? "#fff8e8"
                  : "#ffffff";
            ctx.beginPath();
            ctx.arc(x, y, environmentEffectId === "snow" ? particle.size + 1.6 : environmentEffectId === "stars" ? 1.2 : particle.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      const burst = burstRef.current;
      if (burst && strength > 0) {
        const age = (now - burst.born) / 700;
        if (age < 1) {
          const cx = burst.x * width;
          const cy = burst.y * height;
          const count = Math.round(6 + strength * 14);
          for (let index = 0; index < count; index += 1) {
            const angle = (index / count) * Math.PI * 2;
            const radius = age * (18 + strength * 28);
            const px = cx + Math.cos(angle) * radius;
            const py = cy + Math.sin(angle) * radius;
            ctx.globalAlpha = (1 - age) * strength;
            ctx.fillStyle =
              burst.kind === "petals"
                ? "#e7a0b4"
                : burst.kind === "metal" || burst.kind === "flash"
                  ? "#f4e7b0"
                  : burst.kind === "smoke" || burst.kind === "fade"
                    ? "rgba(80,80,86,0.7)"
                    : burst.kind === "magic" || burst.kind === "crystal" || burst.kind === "shatter"
                      ? "#9ad7ff"
                      : accent;
            if (burst.kind === "trail") {
              ctx.fillRect(px, py, 3, 3);
            } else {
              ctx.beginPath();
              ctx.arc(px, py, burst.kind === "glow" || burst.kind === "flash" ? 5 : 2.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          if (burst.kind === "glow" || burst.kind === "landing" || burst.kind === "flash" || burst.kind === "magic") {
            ctx.globalAlpha = (1 - age) * 0.45 * strength;
            ctx.strokeStyle = accent;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx, cy, 12 + age * 22, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }
      frame = window.requestAnimationFrame(draw);
    };
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    if (strength > 0) frame = window.requestAnimationFrame(draw);
    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };
  }, [environmentEffectId, strength, accent]);

  const check = checkSquare && checkEffectId !== "check-none" ? cell(checkSquare, orientation) : null;
  const showMate = mate && mateEffectId === "finale" && intensity > 0;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[16px]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {check ? (
        <span
          className={checkEffectId === "pulse" && strength > 0 ? "check-pulse absolute rounded-full" : "absolute rounded-full"}
          style={{
            left: `${check.x * 100}%`,
            top: `${check.y * 100}%`,
            width: "12%",
            height: "12%",
            transform: "translate(-50%, -50%)",
            border: checkEffectId === "outline" ? `2px solid ${accent}` : "none",
            boxShadow: checkEffectId === "check-glow" || checkEffectId === "pulse" ? `0 0 18px ${accent}` : undefined,
          }}
        />
      ) : null}
      {showMate ? (
        <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-[rgba(28,36,33,0.82)] px-4 py-3 text-center text-sm text-white">
          {mateLabel}
        </div>
      ) : null}
    </div>
  );
}
