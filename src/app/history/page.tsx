import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { HistoryList } from "@/components/history/HistoryList";
import { parseHistoryFilter } from "@/lib/history/filter";
import { listAccountHistory } from "@/server/history";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "История партий",
};

export default function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ outcome?: string; opponent?: string; source?: string }>;
}) {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем историю…</p>}>
        <HistoryContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function HistoryContent({
  searchParams,
}: {
  searchParams: Promise<{ outcome?: string; opponent?: string; source?: string }>;
}) {
  const session = await getSessionAccount();
  if (!session) redirect("/login?next=/history");
  if (!session.emailVerified) redirect("/verify-email");
  const params = await searchParams;
  const filter = parseHistoryFilter(params);
  const history = await listAccountHistory(session.id, session.id, filter);
  if (!history.ok) redirect("/profile");

  return (
    <div className="grid gap-5">
      <div>
        <p className="eyebrow">Профиль</p>
        <h1 className="display mt-2 text-4xl">История партий</h1>
        <p className="muted mt-2 text-sm">
          Показано партий: {history.games.length}. Всего завершённых: {history.total}.
        </p>
      </div>
      <HistoryList
        games={history.games}
        filter={filter}
        action="/history"
        gameHref={(id) => `/history/${id}`}
      />
    </div>
  );
}
