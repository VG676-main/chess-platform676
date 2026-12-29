import type { Metadata } from "next";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Игра",
};

export default function PlayPage() {
  return (
    <div className="page-shell rise">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Игровая страница</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Партия</h1>
        </div>
        <p className="muted max-w-md text-sm leading-6">
          Доска, часы и панель ходов собраны как визуальная основа. Ходы, правила и
          соперники появятся на следующем этапе.
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-3">
          <PlayerBar name="Лев Орлов" rating={2140} clock="10:00" />
          <div className="flex justify-center">
            <ChessBoard />
          </div>
          <PlayerBar name="Мира Соколова" rating={1684} clock="10:00" active />
        </div>

        <Card className="p-5">
          <h2 className="display text-2xl">Ходы</h2>
          <p className="muted mt-2 text-sm leading-6">
            Список пока пуст: механика партии ещё не подключена.
          </p>
          <div className="mt-5 rounded-2xl border border-dashed border-[var(--line-strong)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            1. — —
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-secondary" disabled>
              Ничья
            </button>
            <button type="button" className="btn btn-secondary" disabled>
              Сдаться
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function PlayerBar({
  name,
  rating,
  clock,
  active = false,
}: {
  name: string;
  rating: number;
  clock: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
        active
          ? "border-[var(--pine)] bg-[var(--pine-soft)]"
          : "border-[var(--line)] bg-[var(--paper)]"
      }`}
    >
      <div>
        <p className="font-bold">{name}</p>
        <p className="muted text-sm">Рейтинг {rating}</p>
      </div>
      <p className="display text-2xl tabular-nums">{clock}</p>
    </div>
  );
}
