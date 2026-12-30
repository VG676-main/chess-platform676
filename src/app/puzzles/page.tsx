import type { Metadata } from "next";
import { PuzzleStudio } from "@/components/puzzles/PuzzleStudio";

export const metadata: Metadata = {
  title: "Задачи",
};

export default function PuzzlesPage() {
  return (
    <div className="page-shell rise">
      <div className="mb-6">
        <p className="eyebrow">Тактика и расчёт</p>
        <h1 className="display mt-2 text-4xl">Задачи</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          Легальные позиции с решением, которое проверил Stockfish. Есть задача дня, серия, календарь и режим на скорость. Решение открывается после ответа или по запросу.
        </p>
      </div>
      <PuzzleStudio />
    </div>
  );
}
