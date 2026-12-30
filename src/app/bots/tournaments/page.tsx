import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TournamentPanel } from "@/components/bots/TournamentPanel";
import { Card } from "@/components/ui/Card";
import { listTournaments } from "@/server/bot-games";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Турниры с ботами",
};

export default function BotTournamentsPage() {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем турниры…</p>}>
        <TournamentLobby />
      </Suspense>
    </div>
  );
}

async function TournamentLobby() {
  const session = await getSessionAccount();
  if (!session?.emailVerified) {
    return (
      <Card className="p-6">
        <h1 className="display text-4xl">Турниры</h1>
        <p className="muted mt-3 text-sm">Войдите, чтобы сохранять прохождение и награды.</p>
        <Link href="/login?next=/bots/tournaments" className="btn btn-primary mt-4">
          Войти
        </Link>
      </Card>
    );
  }
  const progress = await listTournaments(session.id);
  return (
    <div className="grid gap-4">
      <div>
        <p className="eyebrow">AI Tournament</p>
        <h1 className="display mt-2 text-4xl">Турниры</h1>
        <p className="muted mt-2 text-sm">Награда появляется только после реальных побед.</p>
      </div>
      <TournamentPanel
        initial={progress.map((item) => ({
          id: item.id,
          level: item.level,
          stageIndex: item.stageIndex,
          stageWins: item.stageWins,
          status: item.status,
        }))}
      />
    </div>
  );
}
