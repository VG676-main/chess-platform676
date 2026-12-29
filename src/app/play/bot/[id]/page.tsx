import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BotRoom } from "@/components/bots/BotRoom";
import { getBotGame } from "@/server/bot-games";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Партия с ботом",
};

export default function BotPlayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Готовим партию…</p>}>
        <BotPlay params={params} />
      </Suspense>
    </div>
  );
}

async function BotPlay({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionAccount();
  if (!session) redirect("/login?next=/bots");
  if (!session.emailVerified) redirect("/verify-email");
  const { id } = await params;
  const result = await getBotGame(session, id);
  if (!result.ok) redirect("/bots");
  return <BotRoom initial={result.game} />;
}
