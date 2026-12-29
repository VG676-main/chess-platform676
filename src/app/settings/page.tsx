import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/auth/LogoutButton";
import {
  AvatarSettingsForm,
  ProfileSettingsForm,
} from "@/components/profile/SettingsForms";
import { getOwnSettings } from "@/server/queries";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Настройки",
};

export default function SettingsPage() {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем настройки…</p>}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}

async function SettingsContent() {
  const session = await getSessionAccount();
  if (!session) {
    redirect("/login");
  }
  if (!session.emailVerified) {
    redirect("/verify-email");
  }

  const settings = await getOwnSettings();
  if (!settings) {
    redirect("/login");
  }

  return (
    <div className="grid gap-5">
      <div>
        <p className="eyebrow">Аккаунт</p>
        <h1 className="display mt-2 text-4xl">Настройки профиля</h1>
        <p className="muted mt-2 text-sm">Почта аккаунта: {settings.email}</p>
      </div>
      <AvatarSettingsForm accountId={settings.id} hasAvatar={Boolean(settings.avatarMime)} />
      <ProfileSettingsForm
        nickname={settings.nickname}
        bio={settings.bio}
        profileVisibility={settings.profileVisibility}
        showStats={settings.showStats}
        showBio={settings.showBio}
        showRatingHistory={settings.showRatingHistory}
        showGameHistory={settings.showGameHistory}
      />
      <div className="md:hidden">
        <LogoutButton />
      </div>
    </div>
  );
}
