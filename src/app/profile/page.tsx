import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BotStatsSection } from "@/components/profile/BotStatsSection";
import { HistorySection } from "@/components/profile/HistorySection";
import { ProfileView } from "@/components/profile/ProfileView";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getProfileByNickname } from "@/server/queries";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Профиль",
};

export default function ProfilePage() {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем профиль…</p>}>
        <OwnProfile />
      </Suspense>
    </div>
  );
}

async function OwnProfile() {
  const session = await getSessionAccount();
  if (!session) {
    redirect("/login");
  }
  if (!session.emailVerified) {
    redirect("/verify-email");
  }

  const profile = await getProfileByNickname(session.nickname);
  if (!profile) {
    redirect("/login");
  }

  return (
    <div className="grid gap-5">
      <ProfileView profile={profile} />
      <ButtonLink href="/coach" variant="secondary">Открыть статистику и план</ButtonLink>
      <HistorySection accountId={session.id} nickname={session.nickname} />
      <BotStatsSection accountId={session.id} />
    </div>
  );
}
