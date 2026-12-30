import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { GameReplay } from "@/components/history/GameReplay";
import { getHistoryGame } from "@/server/history";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Партия",
};

export default function HistoryGamePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем партию…</p>}>
        <HistoryGame params={params} />
      </Suspense>
    </div>
  );
}

async function HistoryGame({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionAccount();
  if (!session) redirect("/login?next=/history");
  const { id } = await params;
  const result = await getHistoryGame(id, session.id);
  if (!result.ok && result.status === 404) notFound();
  if (!result.ok) {
    return <p className="muted">{result.message}</p>;
  }
  return (
    <div className="grid gap-4">
      <Link href="/history" className="btn btn-secondary w-fit">
        К истории
      </Link>
      <GameReplay game={result.game} />
    </div>
  );
}
