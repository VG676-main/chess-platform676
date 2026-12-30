"use client";

export function EvalGraph({
  points,
  ply,
  onSelect,
}: {
  points: number[];
  ply: number;
  onSelect: (ply: number) => void;
}) {
  if (points.length === 0) return null;
  const width = 320;
  const height = 120;
  const path = points
    .map((value, index) => {
      const x = points.length === 1 ? 0 : (index / (points.length - 1)) * width;
      const y = height - (Math.max(0, Math.min(100, value)) / 100) * height;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const markerX = points.length === 1 ? 0 : (ply / (points.length - 1)) * width;
  const markerY = height - (Math.max(0, Math.min(100, points[ply] ?? 50)) / 100) * height;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-32 w-full cursor-pointer rounded-2xl bg-[var(--pine-soft)]"
        role="img"
        aria-label="График оценки"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const ratio = box.width === 0 ? 0 : (event.clientX - box.left) / box.width;
          onSelect(Math.max(0, Math.min(points.length - 1, Math.round(ratio * (points.length - 1)))));
        }}
      >
        <line x1="0" x2={width} y1={height / 2} y2={height / 2} stroke="rgba(28,36,33,0.2)" />
        <path d={path} fill="none" stroke="#1f6a52" strokeWidth="2.5" />
        <circle cx={markerX} cy={markerY} r="4" fill="#9a4b32" />
      </svg>
      <p className="muted mt-2 text-xs">Нажмите на график, чтобы перейти к позиции. Сейчас шансы белых: {(points[ply] ?? 50).toFixed(0)}%.</p>
    </div>
  );
}
