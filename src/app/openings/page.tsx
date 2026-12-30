import type { Metadata } from "next";
import { OpeningStudio } from "@/components/openings/OpeningStudio";

export const metadata: Metadata = { title: "Дебюты" };

export default function OpeningsPage() {
  return (
    <div className="page-shell rise">
      <div className="mb-6">
        <p className="eyebrow">Дебютная библиотека</p>
        <h1 className="display mt-2 text-4xl">Дебюты</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          Линии, которые уже используются ботами. Их можно пройти на доске, потренировать по памяти и сохранить в личную книгу.
        </p>
      </div>
      <OpeningStudio />
    </div>
  );
}
