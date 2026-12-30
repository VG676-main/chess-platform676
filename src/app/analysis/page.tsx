import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalysisStudio } from "@/components/analysis/AnalysisStudio";

export const metadata: Metadata = {
  title: "Анализ",
};

export default function AnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{ history?: string }>;
}) {
  return (
    <div className="page-shell rise">
      <div className="mb-6">
        <p className="eyebrow">Шахматный разбор</p>
        <h1 className="display mt-2 text-4xl">Анализ</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          Stockfish разбирает позицию и завершённую партию. Можно вставить FEN или PGN, открыть партию из истории или нажать «Анализировать партию» после игры. Движок Stockfish распространяется по лицензии GPL.
        </p>
      </div>
      <Suspense fallback={<p className="muted">Загружаем анализ…</p>}>
        <AnalysisContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AnalysisContent({ searchParams }: { searchParams: Promise<{ history?: string }> }) {
  const params = await searchParams;
  return <AnalysisStudio historyId={params.history ?? null} />;
}
