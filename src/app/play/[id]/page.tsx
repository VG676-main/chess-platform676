import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { MatchRoom } from "@/components/matches/MatchRoom";
import { getMatchForAccount } from "@/server/matches";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Партия",
};

export default function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем партию…</p>}>
        <MatchContent params={params} />
      </Suspense>
    </div>
  );
}

async function MatchContent({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionAccount();
  const { id } = await params;
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/play/${id}`)}`);
  }
  if (!session.emailVerified) {
    redirect("/verify-email");
  }

  const result = await getMatchForAccount(session.id, id);
  if (!result.ok) {
    redirect("/play");
  }

  return <MatchRoom initial={result.match} accountId={session.id} />;
}
