import { Suspense } from "react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { getPlatformSnapshot } from "@/server/queries";

export default function HomePage() {
  return (
    <div className="page-shell">
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rise">
          <p className="eyebrow">Шахматная платформа</p>
          <h1 className="display mt-4 max-w-xl text-[clamp(2.6rem,7vw,4.8rem)]">
            Тихая сила точной игры.
          </h1>
          <p className="muted mt-5 max-w-lg text-base leading-7 sm:text-lg">
            Kaissa собирает доску, профиль и будущие партии в спокойный интерфейс.
            Сейчас готов фундамент: навигация, страницы и база данных.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/play">Открыть доску</ButtonLink>
            <ButtonLink href="/register" variant="secondary">
              Создать аккаунт
            </ButtonLink>
          </div>
        </div>
        <div className="rise flex justify-center lg:justify-end">
          <ChessBoard />
        </div>
      </section>

      <section className="mt-14 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="eyebrow">Доска</p>
          <h2 className="display mt-3 text-2xl">Игровая страница</h2>
          <p className="muted mt-3 text-sm leading-6">
            Визуальная основа партии: часы, доска и список ходов. Правила появятся позже.
          </p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Кабинет</p>
          <h2 className="display mt-3 text-2xl">Профиль игрока</h2>
          <p className="muted mt-3 text-sm leading-6">
            Карточка, рейтинг и история читаются из PostgreSQL, без игровой логики.
          </p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Вход</p>
          <h2 className="display mt-3 text-2xl">Аккаунт</h2>
          <p className="muted mt-3 text-sm leading-6">
            Страницы входа и регистрации уже в навигации. Авторизация будет следующим шагом.
          </p>
        </Card>
      </section>

      <Suspense fallback={<PlatformStatusFallback />}>
        <PlatformStatus />
      </Suspense>
    </div>
  );
}

async function PlatformStatus() {
  let snapshot: Awaited<ReturnType<typeof getPlatformSnapshot>> | null = null;

  try {
    snapshot = await getPlatformSnapshot();
  } catch {
    snapshot = null;
  }

  if (!snapshot) {
    return (
      <Card className="mt-8 p-5">
        <p className="eyebrow">База данных</p>
        <p className="mt-2 text-sm leading-6 text-[var(--clay)]">
          Не удалось прочитать PostgreSQL. Проверьте DATABASE_URL и доступность сервера.
        </p>
      </Card>
    );
  }

  return (
    <Card className="mt-8 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="eyebrow">База данных</p>
        <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
          PostgreSQL подключена. Игроков в каталоге: {snapshot.playerCount}.
          Демонстрационных партий: {snapshot.gameCount}.
        </p>
      </div>
      <ButtonLink href="/profile" variant="secondary">
        Смотреть профиль @{snapshot.featuredHandle}
      </ButtonLink>
    </Card>
  );
}

function PlatformStatusFallback() {
  return (
    <Card className="mt-8 p-5">
      <p className="eyebrow">База данных</p>
      <p className="muted mt-2 text-sm">Проверяем подключение…</p>
    </Card>
  );
}
