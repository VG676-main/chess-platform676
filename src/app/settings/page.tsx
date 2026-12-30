import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Card } from "@/components/ui/Card";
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
      <Card className="p-5">
        <h2 className="display text-2xl">Разделы</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            ["/history", "История"],
            ["/analysis", "Анализ"],
            ["/puzzles", "Задачи"],
            ["/openings", "Дебюты"],
            ["/learn", "Обучение"],
            ["/coach", "Тренер"],
            ["/customize", "Оформление"],
            ["/shop", "Магазин"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="btn btn-secondary">
              {label}
            </Link>
          ))}
        </div>
      </Card>
      <div className="md:hidden">
        <LogoutButton />
      </div>
    </div>
  );
}
