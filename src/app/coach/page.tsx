import type { Metadata } from "next";
import { CoachStudio } from "@/components/coach/CoachStudio";

export const metadata: Metadata = { title: "Тренер" };

export default function CoachPage() {
  return (
    <div className="page-shell rise">
      <div className="mb-6">
        <p className="eyebrow">Статистика и план</p>
        <h1 className="display mt-2 text-4xl">Тренер Null</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          Null смотрит завершённые партии, сохранённые разборы и задачи. Точность появляется только после настоящего разбора Stockfish.
        </p>
      </div>
      <CoachStudio />
    </div>
  );
}
