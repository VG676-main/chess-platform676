import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { getProfileSnapshot } from "@/server/queries";

export const metadata: Metadata = {
  title: "Профиль",
};

export default function ProfilePage() {
  return (
    <div className="page-shell">
      <Suspense fallback={<ProfileFallback />}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}

async function ProfileContent() {
  let profile: Awaited<ReturnType<typeof getProfileSnapshot>> | undefined;
  let failed = false;

  try {
    profile = await getProfileSnapshot();
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <Card className="p-6">
        <h1 className="display text-4xl">Профиль</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--clay)]">
          Профиль читается из базы данных, но подключение сейчас недоступно.
        </p>
      </Card>
    );
  }

  if (!profile) {
    return (
      <Card className="p-6">
        <h1 className="display text-4xl">Профиль не найден</h1>
        <p className="muted mt-3">В базе пока нет демонстрационного игрока.</p>
      </Card>
    );
  }

  return (
      <div className="rise grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <p className="eyebrow">Демонстрационный профиль</p>
          <div className="mt-5 flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-[var(--pine)] text-2xl text-[#f7fbf8]">
              {profile.displayName.slice(0, 1)}
            </div>
            <div>
              <h1 className="display text-4xl">{profile.displayName}</h1>
              <p className="muted mt-1">
                @{profile.handle}
                {profile.title ? ` · ${profile.title}` : ""}
                {profile.country ? ` · ${profile.country}` : ""}
              </p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-7 text-[var(--ink-soft)]">{profile.bio}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[var(--pine-soft)] p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--pine-deep)]">
                Рейтинг
              </p>
              <p className="display mt-2 text-3xl">{profile.rating}</p>
            </div>
            <div className="rounded-2xl bg-[var(--clay-soft)] p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--clay)]">
                Партии
              </p>
              <p className="display mt-2 text-3xl">{profile.games.length}</p>
            </div>
          </div>
          <div className="mt-6">
            <ButtonLink href="/play" variant="secondary">
              Перейти к доске
            </ButtonLink>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="display text-3xl">Недавние партии</h2>
          <p className="muted mt-2 text-sm">Записи загружены из PostgreSQL.</p>
          <ul className="mt-5 flex flex-col gap-3">
            {profile.games.map((game) => (
              <li
                key={game.id}
                className="flex flex-col gap-1 rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-bold">{game.opponent}</p>
                  <p className="muted text-sm">
                    {game.color === "white" ? "Белые" : "Чёрные"} · {game.timeControl}
                  </p>
                </div>
                <p className="font-bold text-[var(--pine-deep)]">{game.result}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
  );
}

function ProfileFallback() {
  return (
    <Card className="p-6">
      <p className="eyebrow">Профиль</p>
      <p className="muted mt-3">Загружаем данные игрока…</p>
    </Card>
  );
}
