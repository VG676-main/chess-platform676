import type { Metadata } from "next";
import { Suspense } from "react";
import { ChessGame } from "@/components/chess/ChessGame";
import { createGame } from "@/lib/chess/rules";

export const metadata: Metadata = {
  title: "Игра",
};

export default function PlayPage({
  searchParams,
}: {
  searchParams: Promise<{ fen?: string }>;
}) {
  return (
    <div className="page-shell rise">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Игровая страница</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Партия</h1>
        </div>
        <p className="muted max-w-md text-sm leading-6">
          Ходы проверяет шахматный движок. Можно ходить мышью, касанием или выбором
          фигуры и клетки.
        </p>
      </div>
      <Suspense fallback={<p className="muted">Готовим доску…</p>}>
        <PlayBoard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PlayBoard({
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
