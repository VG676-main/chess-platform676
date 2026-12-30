import type { Metadata } from "next";
import { Suspense } from "react";
import { BotLobby } from "@/components/bots/BotLobby";
import { getBotPreferences } from "@/server/bot-games";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Боты",
};

export default function BotsPage({
  searchParams,
}: {
  searchParams: Promise<{ character?: string }>;
}) {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем соперников…</p>}>
        <BotsLobby searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function BotsLobby({
  searchParams,
}: {
  searchParams: Promise<{ character?: string }>;
}) {
  const params = await searchParams;
  const session = await getSessionAccount();
  const signedIn = Boolean(session?.emailVerified);
  const preferences = signedIn && session
    ? await getBotPreferences(session.id)
    : { adaptiveElo: 1000, adaptiveEnabled: true, botDialogues: true };

  return (
    <BotLobby
      signedIn={signedIn}
      initialCharacterId={params.character}
      adaptiveElo={preferences.adaptiveElo}
      adaptiveEnabled={preferences.adaptiveEnabled}
      botDialogues={preferences.botDialogues}
    />
  );
}
