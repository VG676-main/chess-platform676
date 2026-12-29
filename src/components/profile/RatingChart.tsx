import type { RatingChartPoint } from "@/server/queries";

export function RatingChart({ points }: { points: RatingChartPoint[] }) {
  if (points.length === 0) {
    return <p className="muted text-sm">История рейтинга появится после первых партий.</p>;
  }

  const width = 560;
  const height = 180;
  const ratings = points.map((point) => point.rating);
  const min = Math.min(...ratings) - 20;
  const max = Math.max(...ratings) + 20;
  const span = Math.max(max - min, 1);

  const coords = points.map((point, index) => {
    const x = points.length === 1 ? width / 2 : (index / (points.length - 1)) * width;
    const y = height - ((point.rating - min) / span) * height;
    return `${x},${y}`;
  });

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label="График изменения рейтинга">
        <polyline
          fill="none"
          stroke="#1f6a52"
          strokeWidth="3"
          points={coords.join(" ")}
        />
        {points.map((point, index) => {
          const [x, y] = coords[index].split(",");
          return <circle key={`${point.recordedAt}-${index}`} cx={x} cy={y} r="4" fill="#164c3b" />;
        })}
      </svg>
      <p className="muted mt-2 text-sm">
        {points.length === 1
          ? `Стартовый рейтинг ${points[0].rating}. Изменений пока не было.`
          : `Точек на графике: ${points.length}.`}
      </p>
    </div>
  );
}
