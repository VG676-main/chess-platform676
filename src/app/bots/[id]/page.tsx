import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PlayCharacterButton } from "@/components/bots/PlayCharacterButton";
import { Card } from "@/components/ui/Card";
import { adaptiveCharacterId, categoryFor, categoryTitles, characterPublic, getCharacter } from "@/lib/bots/characters";
import { archetypes } from "@/lib/bots/personalities";
import { botStatsForAccount, getBotPreferences } from "@/server/bot-games";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Персонаж",
};

export default function BotCharacterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="page-shell rise">
      <Suspense fallback={<p className="muted">Загружаем персонажа…</p>}>
        <CharacterCard params={params} />
      </Suspense>
    </div>
  );
}

async function CharacterCard({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const character = getCharacter(id);
  if (!character) notFound();
  const view = characterPublic(character);
  const session = await getSessionAccount();
  const preferences = session?.emailVerified ? await getBotPreferences(session.id) : null;
  const shownElo =
    character.id === adaptiveCharacterId
      ? preferences?.adaptiveEnabled === false
        ? 1000
        : (preferences?.adaptiveElo ?? 1000)
      : view.elo;
  const categoryTitle =
    character.id === adaptiveCharacterId ? categoryTitles[categoryFor(shownElo)] : view.categoryTitle;
  const stats = session?.emailVerified ? await botStatsForAccount(session.id) : null;
  const mine = stats?.opponents.find((item) => item.characterId === character.id);

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={view.avatar} alt={`Аватар ${view.name}`} className="h-24 w-24 rounded-full" />
        <div>
          <p className="eyebrow">{categoryTitle}</p>
          <h1 className="display mt-2 text-4xl">{view.name}</h1>
          <p className="muted mt-2 text-sm">около {shownElo}</p>
        </div>
      </div>
      <p className="mt-4 leading-7">{view.bio}</p>
      {view.motto ? <p className="mt-3 text-sm leading-6">Девиз: «{view.motto}».</p> : null}
      {view.playNotes.length > 0 ? (
        <ul className="mt-3 grid gap-1 text-sm leading-6">
          {view.playNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-bold">Стиль</dt>
          <dd>{view.style}</dd>
        </div>
        <div>
          <dt className="font-bold">Характер</dt>
          <dd>{view.archetypeTitle}. {archetypes[character.archetype].summary}</dd>
        </div>
        <div>
          <dt className="font-bold">Агрессия</dt>
          <dd>{view.aggression}</dd>
        </div>
        <div>
          <dt className="font-bold">Любимые дебюты</dt>
          <dd>{view.openings.join(", ")}</dd>
        </div>
        <div>
          <dt className="font-bold">Сильные стороны</dt>
          <dd>{view.strengths.join(", ")}</dd>
        </div>
        <div>
          <dt className="font-bold">Слабые стороны</dt>
          <dd>{view.weaknesses.join(", ")}</dd>
        </div>
      </dl>
      <p className="muted mt-4 text-sm">
        Сыграно партий этим персонажем на вашем аккаунте: {mine?.games ?? 0}.
        {mine ? ` Ваши победы ${mine.wins}, поражения ${mine.losses}, ничьи ${mine.draws}.` : ""}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {session?.emailVerified ? (
          <PlayCharacterButton characterId={character.id} />
        ) : (
          <Link href={`/login?next=/bots/${character.id}`} className="btn btn-primary">
            Войти, чтобы сыграть
          </Link>
        )}
        <Link href="/bots" className="btn btn-secondary">
          К галерее
        </Link>
      </div>
    </Card>
  );
}
