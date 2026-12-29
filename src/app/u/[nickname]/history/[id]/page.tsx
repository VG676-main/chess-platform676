import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GameReplay } from "@/components/history/GameReplay";
import { getHistoryGame } from "@/server/history";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Партия",
};

export default function PublicHistoryGamePage({
  params,
}: {
  params: Promise<{ nickname: string; id: string }>;
}) {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем партию…</p>}>
        <PublicHistoryGame params={params} />
      </Suspense>
    </div>
  );
}

async function PublicHistoryGame({
  params,
}: {
  params: Promise<{ nickname: string; id: string }>;
}) {
  const { nickname, id } = await params;
  const session = await getSessionAccount();
  const result = await getHistoryGame(id, session?.id ?? null);
  if (!result.ok && result.status === 404) notFound();
  if (!result.ok) return <p className="muted">{result.message}</p>;
  if (result.game.ownerNickname.toLowerCase() !== nickname.toLowerCase()) notFound();
  return (
    <div className="grid gap-4">
      <Link href={`/u/${nickname.toLowerCase()}/history`} className="btn btn-secondary w-fit">
        К истории
      </Link>
      <GameReplay game={result.game} />
    </div>
  );
}
