import type { Metadata } from "next";
import { LearnStudio } from "@/components/learn/LearnStudio";

export const metadata: Metadata = { title: "Обучение" };

export default function LearnPage() {
  return (
    <div className="page-shell rise">
      <div className="mb-6">
        <p className="eyebrow">Стратегия, эндшпиль и расчёт</p>
        <h1 className="display mt-2 text-4xl">Обучение</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          Упражнения на развитие, окончания и расчёт вариантов. После разбора своей партии можно вернуться к позиции ошибки и найти ход, который указал Stockfish.
        </p>
      </div>
      <LearnStudio />
    </div>
  );
}
