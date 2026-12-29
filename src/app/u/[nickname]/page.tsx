import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BotStatsSection } from "@/components/profile/BotStatsSection";
import { HistorySection } from "@/components/profile/HistorySection";
import { ProfileView } from "@/components/profile/ProfileView";
import { getProfileByNickname } from "@/server/queries";

export const metadata: Metadata = {
  title: "Профиль игрока",
};

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ nickname: string }>;
}) {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем профиль…</p>}>
        <PublicProfile params={params} />
      </Suspense>
    </div>
  );
}

async function PublicProfile({
  params,
}: {
  params: Promise<{ nickname: string }>;
}) {
  const { nickname } = await params;
  const profile = await getProfileByNickname(nickname);
  if (!profile) {
    notFound();
  }
  return (
    <div className="grid gap-5">
      <ProfileView profile={profile} />
      {!profile.isPrivate ? <HistorySection accountId={profile.id} nickname={profile.nickname} /> : null}
      {!profile.isPrivate && !profile.statsHidden ? (
        <BotStatsSection accountId={profile.id} />
      ) : null}
    </div>
  );
}
