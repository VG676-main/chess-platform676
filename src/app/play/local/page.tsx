import type { Metadata } from "next";
import { Suspense } from "react";
import { ChessGame } from "@/components/chess/ChessGame";
import { createGame } from "@/lib/chess/rules";

export const metadata: Metadata = {
  title: "Партия на одном устройстве",
};

export default function LocalPlayPage({
  searchParams,
}: {
  searchParams: Promise<{ fen?: string }>;
}) {
  return (
    <div className="page-shell rise">
      <div className="mb-6">
        <p className="eyebrow">Локальная партия</p>
        <h1 className="display mt-2 text-4xl">На одном устройстве</h1>
      </div>
      <Suspense fallback={<p className="muted">Готовим доску…</p>}>
        <LocalBoard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function LocalBoard({
  searchParams,
}: {
  searchParams: Promise<{ fen?: string }>;
}) {
  const params = await searchParams;
  const initialFen = readFen(params.fen);
  return <ChessGame key={initialFen} initialFen={initialFen} />;
}

function readFen(value: string | undefined) {
  if (!value) return undefined;
  try {
    return createGame(value).fen();
  } catch {
    return undefined;
  }
}
