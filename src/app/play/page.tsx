import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreateMatchForm } from "@/components/matches/CreateMatchForm";
import { PlayLive } from "@/components/matches/PlayLive";
import { Card } from "@/components/ui/Card";
import { listMatches, listNotifications } from "@/server/matches";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Игра",
};

export default function PlayPage() {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем партии…</p>}>
        <PlayLobby />
      </Suspense>
    </div>
  );
}

async function PlayLobby() {
  const session = await getSessionAccount();

  if (!session) {
    return (
      <Card className="mx-auto max-w-xl p-6">
        <p className="eyebrow">Игра с другом</p>
        <h1 className="display mt-2 text-4xl">Асинхронные партии</h1>
        <p className="muted mt-3 text-sm leading-6">
          Войдите, чтобы создать партию, отправить ссылку и ходить в удобное время.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/login?next=/play" className="btn btn-primary">
            Войти
          </Link>
          <Link href="/register?next=/play" className="btn btn-secondary">
            Регистрация
          </Link>
          <Link href="/play/local" className="btn btn-ghost">
            Партия на одном устройстве
          </Link>
          <Link href="/bots" className="btn btn-ghost">
            Игра с ботом
          </Link>
        </div>
      </Card>
    );
  }

  if (!session.emailVerified) {
    return (
      <Card className="mx-auto max-w-xl p-6">
        <h1 className="display text-4xl">Подтвердите почту</h1>
        <p className="muted mt-3 text-sm">После подтверждения можно создавать партии с друзьями.</p>
        <Link href="/verify-email" className="btn btn-primary mt-5">
          Подтвердить почту
        </Link>
      </Card>
    );
  }

  const [matches, notifications] = await Promise.all([
    listMatches(session.id),
    listNotifications(session.id),
  ]);
  return (
    <div className="grid gap-5">
      <div>
        <p className="eyebrow">Игра с другом</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">Партии</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          Создайте партию, отправьте ссылку и отвечайте, когда будет удобно. Ходы
          сохраняются на сервере после каждого хода.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <PlayLive
          initialMatches={matches}
          initialNotifications={notifications.map((item) => ({
            id: item.id,
            matchId: item.matchId,
            body: item.body,
            readAt: item.readAt?.toISOString() ?? null,
          }))}
        />

        <div className="grid gap-5">
          <Card className="p-5">
            <h2 className="display text-2xl">Новая партия</h2>
            <div className="mt-4">
              <CreateMatchForm />
            </div>
          </Card>
          <Link href="/play/local" className="btn btn-secondary">
            Партия на одном устройстве
          </Link>
          <Link href="/bots" className="btn btn-secondary">
            Игра с ботом
          </Link>
        </div>
      </div>
    </div>
  );
}
