import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { HistoryList } from "@/components/history/HistoryList";
import { parseHistoryFilter } from "@/lib/history/filter";
import { listAccountHistory } from "@/server/history";
import { getProfileByNickname } from "@/server/queries";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "История партий",
};

export default function PublicHistoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ nickname: string }>;
  searchParams: Promise<{ outcome?: string; opponent?: string; source?: string }>;
}) {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем историю…</p>}>
        <PublicHistory params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PublicHistory({
  params,
  searchParams,
}: {
  params: Promise<{ nickname: string }>;
  searchParams: Promise<{ outcome?: string; opponent?: string; source?: string }>;
}) {
  const { nickname } = await params;
  const profile = await getProfileByNickname(nickname);
  if (!profile) notFound();
  const session = await getSessionAccount();
  const filter = parseHistoryFilter(await searchParams);
  const history = await listAccountHistory(profile.id, session?.id ?? null, filter);

  return (
    <div className="grid gap-5">
      <div>
        <p className="eyebrow">Профиль</p>
        <h1 className="display mt-2 text-4xl">История партий {profile.nickname}</h1>
      </div>
      {history.ok ? (
        <HistoryList
          games={history.games}
          filter={filter}
          action={`/u/${profile.nickname.toLowerCase()}/history`}
          gameHref={(id) => `/u/${profile.nickname.toLowerCase()}/history/${id}`}
        />
      ) : (
        <p className="muted">{history.message}</p>
      )}
    </div>
  );
}
