export function nextAdaptiveElo(input: {
  current: number;
  botElo: number;
  outcome: "win" | "loss" | "draw";
}): number {
  const current = Math.max(400, Math.min(2900, Math.round(input.current)));
  let next = current;
  if (input.outcome === "win") next = current + (input.botElo >= current ? 40 : 25);
  else if (input.outcome === "loss") next = current - (input.botElo <= current ? 40 : 25);
  else if (input.botElo > current + 40) next = current + 10;
  else if (input.botElo < current - 40) next = current - 10;
  return Math.max(400, Math.min(2900, next));
}

export function challengeElo(adaptiveElo: number) {
  return Math.min(2900, Math.max(1500, adaptiveElo + 400));
}
