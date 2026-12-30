import type { Appearance } from "@/lib/customize/appearance";

let context: AudioContext | null = null;

function audio() {
  if (typeof window === "undefined") return null;
  context ??= new AudioContext();
  return context;
}

function tone(frequency: number, duration: number, volume: number, type: OscillatorType) {
  const ctx = audio();
  if (!ctx || volume <= 0) return;
  if (ctx.state === "suspended") void ctx.resume();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = volume;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  oscillator.stop(ctx.currentTime + duration);
}

export function playChessSound(
  kind: "move" | "capture" | "check" | "castle" | "promote" | "end",
  appearance: Appearance,
) {
  if (appearance.soundMuted) return;
  const level = (value: number) => (value / 100) * 0.08;
  const pack = appearance.soundPackId;
  const wave: OscillatorType = pack === "glass" ? "sine" : pack === "digital" ? "square" : "triangle";
  const lift = pack === "glass" ? 1.35 : pack === "digital" ? 0.82 : 1;
  const span = pack === "digital" ? 0.7 : 1;
  if (kind === "move") tone(420 * lift, 0.08 * span, level(appearance.soundMove), wave);
  if (kind === "castle") tone(360 * lift, 0.12 * span, level(appearance.soundMove), wave);
  if (kind === "promote") tone(620 * lift, 0.16 * span, level(appearance.soundMove), pack === "wood" ? "sine" : wave);
  if (kind === "capture") tone(220 * lift, 0.12 * span, level(appearance.soundCapture), pack === "glass" ? "triangle" : "square");
  if (kind === "check") tone(740 * lift, 0.16 * span, level(appearance.soundCheck), "sine");
  if (kind === "end") {
    tone(330 * lift, 0.2 * span, level(appearance.soundEnd), "sine");
    tone(490 * lift, 0.28 * span, level(appearance.soundEnd), wave);
  }
}
