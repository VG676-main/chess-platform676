const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

const START: Record<string, { glyph: string; white: boolean }> = {
  a8: { glyph: "♜", white: false },
  b8: { glyph: "♞", white: false },
  c8: { glyph: "♝", white: false },
  d8: { glyph: "♛", white: false },
  e8: { glyph: "♚", white: false },
  f8: { glyph: "♝", white: false },
  g8: { glyph: "♞", white: false },
  h8: { glyph: "♜", white: false },
  a7: { glyph: "♟", white: false },
  b7: { glyph: "♟", white: false },
  c7: { glyph: "♟", white: false },
  d7: { glyph: "♟", white: false },
  e7: { glyph: "♟", white: false },
  f7: { glyph: "♟", white: false },
  g7: { glyph: "♟", white: false },
  h7: { glyph: "♟", white: false },
  a2: { glyph: "♟", white: true },
  b2: { glyph: "♟", white: true },
  c2: { glyph: "♟", white: true },
  d2: { glyph: "♟", white: true },
  e2: { glyph: "♟", white: true },
  f2: { glyph: "♟", white: true },
  g2: { glyph: "♟", white: true },
  h2: { glyph: "♟", white: true },
  a1: { glyph: "♜", white: true },
  b1: { glyph: "♞", white: true },
  c1: { glyph: "♝", white: true },
  d1: { glyph: "♛", white: true },
  e1: { glyph: "♚", white: true },
  f1: { glyph: "♝", white: true },
  g1: { glyph: "♞", white: true },
  h1: { glyph: "♜", white: true },
};

export function ChessBoard({ compact = false }: { compact?: boolean }) {
  const ranks = [8, 7, 6, 5, 4, 3, 2, 1];

  return (
    <div
      className={`overflow-hidden rounded-[22px] border border-[var(--line-strong)] bg-[var(--paper)] p-2 shadow-[var(--shadow)] ${
        compact ? "w-full max-w-[280px]" : "w-full max-w-[560px]"
      }`}
      role="img"
      aria-label="Шахматная доска в начальной позиции"
    >
      <div className="grid grid-cols-8 overflow-hidden rounded-[16px]">
        {ranks.map((rank) =>
          FILES.map((file, fileIndex) => {
            const square = `${file}${rank}`;
            const dark = (fileIndex + rank) % 2 === 1;
            const piece = START[square];

            return (
              <div
                key={square}
                className={`relative aspect-square ${
                  dark ? "bg-[var(--board-dark)]" : "bg-[var(--board-light)]"
                }`}
              >
                {fileIndex === 0 ? (
                  <span
                    className={`absolute left-1 top-0.5 text-[9px] font-bold ${
                      dark ? "text-[var(--board-light)]" : "text-[var(--board-dark)]"
                    }`}
                  >
                    {rank}
                  </span>
                ) : null}
                {rank === 1 ? (
                  <span
                    className={`absolute bottom-0.5 right-1 text-[9px] font-bold ${
                      dark ? "text-[var(--board-light)]" : "text-[var(--board-dark)]"
                    }`}
                  >
                    {file}
                  </span>
                ) : null}
                {piece ? (
                  <span
                    className={`absolute inset-0 grid place-items-center leading-none ${
                      compact ? "text-[1.35rem]" : "text-[clamp(1.4rem,4.6vw,2.35rem)]"
                    }`}
                    style={{
                      color: piece.white ? "#f7f3ea" : "#17201c",
                      WebkitTextStroke: piece.white ? "1px #1c2421" : "0",
                      textShadow: piece.white
                        ? "0 1px 0 rgba(28, 36, 33, 0.35)"
                        : "0 1px 0 rgba(255, 255, 255, 0.12)",
                      fontFamily:
                        '"Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", serif',
                    }}
                  >
                    {piece.glyph}
                  </span>
                ) : null}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
