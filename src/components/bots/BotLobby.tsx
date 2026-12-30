"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BotPreferences } from "@/components/bots/BotPreferences";
import { Card } from "@/components/ui/Card";
import { adaptiveCharacter, adaptiveCharacterId, characterForElo, characters, characterPublic } from "@/lib/bots/characters";
import { modeCatalog, type BotMode } from "@/lib/bots/modes";
import { listStrengthLevels } from "@/lib/bots/strength";

type PublicCharacter = ReturnType<typeof characterPublic>;

export function BotLobby({
  signedIn,
  initialCharacterId,
  adaptiveElo,
  adaptiveEnabled,
  botDialogues,
}: {
  signedIn: boolean;
  initialCharacterId?: string;
  adaptiveElo: number;
  adaptiveEnabled: boolean;
  botDialogues: boolean;
}) {
  const router = useRouter();
  const levels = listStrengthLevels(50);
  const start =
    initialCharacterId === adaptiveCharacterId
      ? adaptiveCharacter
      : (characters.find((item) => item.id === initialCharacterId) ?? characterForElo(1000));
  const [mode, setMode] = useState<BotMode>(
    initialCharacterId === adaptiveCharacterId ? "adaptive" : initialCharacterId ? "character" : "ordinary",
  );
  const mirrorElo = adaptiveEnabled ? adaptiveElo : 1000;
  const [characterId, setCharacterId] = useState(start.id);
  const [elo, setElo] = useState(initialCharacterId === adaptiveCharacterId ? mirrorElo : start.targetElo);
  const [color, setColor] = useState("white");
  const [fen, setFen] = useState("");
  const [seriesWins, setSeriesWins] = useState(2);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectedMode = modeCatalog.find((item) => item.id === mode) ?? modeCatalog[0]!;
  const gallery = useMemo(
    () => characters.map(characterPublic).sort((a, b) => a.elo - b.elo || a.targetElo - b.targetElo),
    [],
  );
  const mirror = { ...characterPublic(adaptiveCharacter), elo: mirrorElo };

  function chooseElo(next: number) {
    setElo(next);
    setCharacterId(characterForElo(next).id);
  }

  function chooseCharacter(id: string) {
    const character = id === adaptiveCharacterId ? adaptiveCharacter : characters.find((item) => item.id === id);
    if (!character) return;
    setCharacterId(character.id);
    setElo(character.id === adaptiveCharacterId ? mirrorElo : character.targetElo);
    if (character.id === adaptiveCharacterId && mode !== "series") setMode("adaptive");
  }

  function chooseMode(next: BotMode) {
    setMode(next);
    if (next === "adaptive") {
      setCharacterId(adaptiveCharacterId);
      setElo(mirrorElo);
    } else if (characterId === adaptiveCharacterId) {
      setCharacterId(start.id === adaptiveCharacterId ? characterForElo(1000).id : start.id);
      setElo(start.id === adaptiveCharacterId ? 1000 : start.targetElo);
    }
  }

  async function startGame() {
    if (!signedIn) {
      router.push("/login?next=/bots");
      return;
    }
    setPending(true);
    setError(null);
    const response = await fetch("/api/bots/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode,
        characterId: selectedMode.allowsCharacter ? characterId : undefined,
        elo: selectedMode.allowsElo ? elo : undefined,
        color,
        fen: selectedMode.allowsFen ? fen : undefined,
        seriesWins: mode === "series" ? seriesWins : undefined,
      }),
    });
    const data = (await response.json().catch(() => null)) as {
      message?: string;
      game?: { id: string };
    } | null;
    setPending(false);
    if (!response.ok || !data?.game) {
      setError(data?.message ?? "Не удалось начать партию.");
      return;
    }
    router.push(`/play/bot/${data.game.id}`);
  }

  return (
    <div className="grid gap-5">
      <Card className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Игра с ботом</p>
            <h1 className="display mt-2 text-4xl">Соперники Larpchess</h1>
          </div>
          <Link href="/bots/tournaments" className="btn btn-secondary">
            Турниры
          </Link>
        </div>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          Соперники стоят по возрастанию силы. Рейтинг приблизительный и не является рейтингом Chess.com или ФИДЕ.
        </p>
        {adaptiveEnabled ? (
          <p className="mt-3 text-sm">Текущая адаптивная сила: около {adaptiveElo}.</p>
        ) : (
          <p className="muted mt-3 text-sm">Адаптивная сила выключена.</p>
        )}
        {signedIn ? (
          <BotPreferences adaptiveEnabled={adaptiveEnabled} botDialogues={botDialogues} />
        ) : null}
      </Card>

      <Card className="p-5">
        <h2 className="display text-2xl">Настройка партии</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="grid gap-1 text-sm font-bold">
            Режим
            <select className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3" value={mode} onChange={(event) => chooseMode(event.target.value as BotMode)}>
              {modeCatalog.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-bold">
            Цвет
            <select className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3" value={color} onChange={(event) => setColor(event.target.value)}>
              <option value="white">Белые</option>
              <option value="black">Чёрные</option>
              <option value="random">Случайно</option>
            </select>
          </label>
          {selectedMode.allowsElo ? (
            <label className="grid gap-1 text-sm font-bold">
              Сила
              <select className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3" value={elo} onChange={(event) => chooseElo(Number(event.target.value))}>
                {levels.map((level) => (
                  <option key={level} value={level}>
                    около {level}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {selectedMode.allowsCharacter ? (
            <label className="grid gap-1 text-sm font-bold">
              Персонаж
              <select className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3" value={characterId} onChange={(event) => chooseCharacter(event.target.value)}>
                {[...gallery, ...(mode === "series" ? [] : [mirror])].map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.elo}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {mode === "series" ? (
            <label className="grid gap-1 text-sm font-bold">
              Побед в серии
              <input
                type="number"
                min={1}
                max={10}
                value={seriesWins}
                onChange={(event) => setSeriesWins(Number(event.target.value))}
                className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
              />
            </label>
          ) : null}
          {selectedMode.allowsFen ? (
            <label className="grid gap-1 text-sm font-bold md:col-span-2">
              Начальная позиция FEN
              <input
                value={fen}
                onChange={(event) => setFen(event.target.value)}
                placeholder="Пусто — обычная начальная позиция"
                className="min-h-12 w-full rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
              />
            </label>
          ) : null}
        </div>
        <p className="muted mt-3 text-sm">
          {selectedMode.description}
          {mode === "adaptive" ? ` Сейчас mirror? играет около ${mirrorElo}.` : ""}
        </p>
        <button type="button" className="btn btn-primary mt-4" onClick={startGame} disabled={pending}>
          {pending ? "Готовим партию…" : signedIn ? "Начать партию" : "Войти и сыграть"}
        </button>
        {error ? <p className="mt-2 text-sm text-[var(--clay)]">{error}</p> : null}
      </Card>

      <section>
        <h2 className="display text-3xl">Адаптивный соперник</h2>
        <Link href="/bots/mirror" className="mt-3 block max-w-md">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mirror.avatar} alt="" className="h-14 w-14 rounded-full" />
              <div>
                <p className="font-bold">{mirror.name}</p>
                <p className="muted text-sm">около {mirror.elo}</p>
              </div>
            </div>
            <p className="mt-3 text-sm">{mirror.archetypeTitle}</p>
            <p className="muted mt-1 text-sm">{mirror.style}</p>
          </Card>
        </Link>
      </section>
      <Gallery characters={gallery} />
    </div>
  );
}

function Gallery({ characters: items }: { characters: PublicCharacter[] }) {
  const groups = ["novice", "amateur", "strong", "expert"] as const;
  const titles = {
    novice: "Новички",
    amateur: "Любители",
    strong: "Сильные игроки",
    expert: "Эксперты",
  };
  return (
    <div className="grid gap-5">
      {groups.map((group) => {
        const visible = items.filter((item) => item.category === group);
        if (visible.length === 0) return null;
        return (
        <section key={group}>
          <h2 className="display text-3xl">{titles[group]}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible
              .map((item) => (
                <Link key={item.id} href={`/bots/${item.id}`} className="block">
                  <Card className="h-full p-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.avatar} alt="" className="h-14 w-14 rounded-full" />
                      <div>
                        <p className="font-bold">{item.name}</p>
                        <p className="muted text-sm">около {item.elo}</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm">{item.archetypeTitle}</p>
                    <p className="muted mt-1 text-sm">{item.style}</p>
                  </Card>
                </Link>
              ))}
          </div>
        </section>
        );
      })}
    </div>
  );
}
