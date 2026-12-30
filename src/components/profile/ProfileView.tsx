import Link from "next/link";
import { RatingChart } from "@/components/profile/RatingChart";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import type { ProfileView as ProfileViewData } from "@/server/queries";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function ProfileView({ profile }: { profile: ProfileViewData }) {
  if (profile.isPrivate) {
    return (
      <Card className="p-6">
        <p className="eyebrow">Закрытый профиль</p>
        <h1 className="display mt-3 text-4xl">{profile.nickname}</h1>
        <p className="muted mt-3 leading-7">
          Этот игрок скрыл профиль. Статистика, описание и аватар недоступны.
        </p>
      </Card>
    );
  }

  return (
    <div className="rise grid gap-5">
      <Card className="p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-[var(--pine)] text-2xl text-[#f7fbf8]">
            {profile.hasAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/avatars/${profile.id}`}
                alt={`Аватар ${profile.nickname}`}
                className="h-full w-full object-cover"
              />
            ) : (
              profile.nickname.slice(0, 1).toUpperCase()
            )}
          </div>
          <div>
            <p className="eyebrow">{profile.isOwner ? "Ваш профиль" : "Профиль игрока"}</p>
            <h1 className="display mt-2 text-4xl">{profile.nickname}</h1>
            <p className="muted mt-2 text-sm">
              На Larpchess с {formatDate(profile.createdAt)} ·{" "}
              <Link href={`/u/${profile.nickname.toLowerCase()}`} className="font-bold text-[var(--pine-deep)]">
                /u/{profile.nickname.toLowerCase()}
              </Link>
            </p>
          </div>
        </div>

        {profile.bioHidden ? (
          <p className="muted mt-5 text-sm">Игрок скрыл описание профиля.</p>
        ) : profile.bio ? (
          <p className="mt-5 text-sm leading-7 text-[var(--ink-soft)]">{profile.bio}</p>
        ) : (
          <p className="muted mt-5 text-sm">Описание профиля пока не заполнено.</p>
        )}

        {profile.isOwner ? (
          <div className="mt-6">
            <ButtonLink href="/settings" variant="secondary">
              Настройки профиля
            </ButtonLink>
          </div>
        ) : null}
      </Card>

      {profile.statsHidden ? (
        <Card className="p-6">
          <h2 className="display text-3xl">Статистика скрыта</h2>
          <p className="muted mt-2 text-sm">Игрок закрыл статистику для других пользователей.</p>
        </Card>
      ) : (
        <Card className="p-6">
          <h2 className="display text-3xl">Статистика</h2>
          {profile.gamesPlayed === 0 ? (
            <p className="muted mt-2 text-sm">Партий ещё не было. Статистика пустая.</p>
          ) : null}
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Elo" value={String(profile.rating ?? "—")} />
            <Stat label="Максимум" value={String(profile.maxRating ?? "—")} />
            <Stat label="Победы" value={String(profile.wins ?? 0)} />
            <Stat label="Поражения" value={String(profile.losses ?? 0)} />
            <Stat label="Ничьи" value={String(profile.draws ?? 0)} />
            <Stat label="Партии" value={String(profile.gamesPlayed ?? 0)} />
            <Stat label="Процент побед" value={profile.winRate ?? "—"} />
          </div>
        </Card>
      )}

      {!profile.statsHidden ? (
        <Card className="p-6">
          <h2 className="display text-3xl">Последние результаты</h2>
          {profile.recentResults && profile.recentResults.length > 0 ? (
            <ul className="mt-4 flex flex-col gap-3">
              {profile.recentResults.map((game) => (
                <li key={game.id} className="rounded-2xl border border-[var(--line)] px-4 py-3">
                  <p className="font-bold">{game.opponentNickname}</p>
                  <p className="muted text-sm">
                    {game.outcome === "win"
                      ? "Победа"
                      : game.outcome === "loss"
                        ? "Поражение"
                        : "Ничья"}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted mt-3 text-sm">Результатов пока нет.</p>
          )}
        </Card>
      ) : null}

      {!profile.statsHidden ? (
        <Card className="p-6">
          <h2 className="display text-3xl">Достижения</h2>
          {profile.achievements && profile.achievements.length > 0 ? (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {profile.achievements.map((item) => (
                <li key={item.id} className="rounded-2xl bg-[var(--pine-soft)] px-4 py-3">
                  <p className="font-bold">{item.title}</p>
                  <p className="muted text-sm">{item.description}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted mt-3 text-sm">Достижений пока нет.</p>
          )}
        </Card>
      ) : null}

      {profile.ratingHistoryHidden ? (
        <Card className="p-6">
          <h2 className="display text-3xl">Рейтинг скрыт</h2>
          <p className="muted mt-2 text-sm">Игрок закрыл график рейтинга.</p>
        </Card>
      ) : (
        <Card className="p-6">
          <h2 className="display text-3xl">Изменение рейтинга</h2>
          <div className="mt-4">
            <RatingChart points={profile.ratingHistory ?? []} />
          </div>
        </Card>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[var(--paper)] p-4">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">{label}</p>
      <p className="display mt-2 text-3xl">{value}</p>
    </div>
  );
}
