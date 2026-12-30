"use client";

import { useEffect, useMemo, useState } from "react";
import type { Square } from "chess.js";
import { PuzzleBoard } from "@/components/puzzles/PuzzleBoard";
import { Card } from "@/components/ui/Card";
import { monthDays, moscowDay, streakFromDays, earnedRewards } from "@/lib/puzzles/daily";
import {
  difficultyLabels,
  puzzleDifficulties,
  puzzleThemes,
  speedLimitMs,
  themeLabels,
  type PublicPuzzle,
  type PuzzleDifficulty,
  type PuzzleTheme,
} from "@/lib/puzzles/types";

type Saved = {
  today: string;
  progress: { puzzleId: string; solved: boolean; failed: boolean; attempts: number; bestTimeMs: number | null }[];
  daily: { day: string; solved: boolean }[];
  stats: { solved: number; failed: number; attempts: number; bestTimeMs: number | null; currentStreak: number; bestStreak: number };
  rewards: { id: string; title: string; note: string }[];
  retry: string[];
};

type GuestStore = {
  progress: Saved["progress"];
  daily: Saved["daily"];
};

const GUEST_KEY = "larpchess_puzzle_progress";

function readGuest(): GuestStore {
  if (typeof window === "undefined") return { progress: [], daily: [] };
  try {
    const parsed = JSON.parse(window.localStorage.getItem(GUEST_KEY) || "") as GuestStore;
    return { progress: parsed.progress ?? [], daily: parsed.daily ?? [] };
  } catch {
    return { progress: [], daily: [] };
  }
}

function writeGuest(store: GuestStore) {
  window.localStorage.setItem(GUEST_KEY, JSON.stringify(store));
}

function guestSaved(store: GuestStore): Saved {
  const today = moscowDay();
  const solvedDays = store.daily.filter((item) => item.solved).map((item) => item.day);
  const streak = streakFromDays(solvedDays, today);
  const solved = store.progress.filter((row) => row.solved);
  const failed = store.progress.filter((row) => row.failed && !row.solved);
  const times = solved.map((row) => row.bestTimeMs).filter((value): value is number => value != null);
  return {
    today,
    progress: store.progress,
    daily: store.daily,
    stats: {
      solved: solved.length,
      failed: failed.length,
      attempts: store.progress.reduce((sum, row) => sum + row.attempts, 0),
      bestTimeMs: times.length ? Math.min(...times) : null,
      currentStreak: streak.current,
      bestStreak: streak.best,
    },
    rewards: earnedRewards(streak.best),
    retry: failed.map((row) => row.puzzleId),
  };
}

function rememberGuest(puzzleId: string, day: string, daily: boolean, solved: boolean, timeMs: number | null) {
  const store = readGuest();
  const existing = store.progress.find((row) => row.puzzleId === puzzleId);
  const next = {
    puzzleId,
    solved: Boolean(existing?.solved || solved),
    failed: solved ? false : true,
    attempts: (existing?.attempts ?? 0) + 1,
    bestTimeMs: solved && timeMs != null ? Math.min(existing?.bestTimeMs ?? timeMs, timeMs) : (existing?.bestTimeMs ?? null),
  };
  store.progress = [...store.progress.filter((row) => row.puzzleId !== puzzleId), next];
  if (daily) {
    const current = store.daily.find((item) => item.day === day);
    store.daily = [
      ...store.daily.filter((item) => item.day !== day),
      { day, solved: Boolean(current?.solved || solved) },
    ];
  }
  writeGuest(store);
  return guestSaved(store);
}

export function PuzzleStudio() {
  const [puzzles, setPuzzles] = useState<PublicPuzzle[]>([]);
  const [dailyId, setDailyId] = useState<string | null>(null);
  const [day, setDay] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [theme, setTheme] = useState<PuzzleTheme | "all">("all");
  const [difficulty, setDifficulty] = useState<PuzzleDifficulty | "all">("all");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [fen, setFen] = useState("");
  const [sans, setSans] = useState<string[]>([]);
  const [mode, setMode] = useState<"untimed" | "speed">("untimed");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Выберите задачу или откройте задачу дня.");
  const [reveal, setReveal] = useState<{ solution: string[]; explanation: string; continuation: string } | null>(null);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [dailyMode, setDailyMode] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    void fetch("/api/puzzles", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!data.ok) return;
        setPuzzles(data.puzzles);
        setDailyId(data.dailyId);
        setDay(data.day);
        setSignedIn(Boolean(data.signedIn));
        setSaved(data.saved ?? guestSaved(readGuest()));
      })
      .catch(() => setMessage("Не удалось загрузить задачи."));
  }, []);

  useEffect(() => {
    if (mode !== "speed" || !startedAt || reveal) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [mode, startedAt, reveal]);

  const current = puzzles.find((puzzle) => puzzle.id === currentId) ?? null;
  const filtered = puzzles.filter((puzzle) => (theme === "all" || puzzle.themes.includes(theme)) && (difficulty === "all" || puzzle.difficulty === difficulty));
  const elapsed = startedAt ? now - startedAt : 0;
  const limit = current ? speedLimitMs(current.difficulty) : 0;

  useEffect(() => {
    if (mode !== "speed" || !current || !startedAt || reveal || locked) return;
    const puzzleId = current.id;
    const timer = window.setTimeout(() => {
      const timeMs = speedLimitMs(current.difficulty);
      setLocked(true);
      void fetch("/api/puzzles/attempt", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ puzzleId, sans, mode, timeMs, daily: dailyMode, fail: true }),
      })
        .then((response) => response.json())
        .then((data) => {
          setMessage(data.message || "Время вышло. Задачу можно решить ещё раз.");
          if (!signedIn) setSaved(rememberGuest(puzzleId, day, dailyMode, false, timeMs));
        })
        .catch(() => setMessage("Не удалось проверить ход."));
    }, Math.max(0, limit - (Date.now() - startedAt)));
    return () => window.clearTimeout(timer);
  }, [mode, current, startedAt, reveal, locked, limit, sans, dailyMode, signedIn, day]);

  const calendar = useMemo(() => (day.length === 10 ? monthDays(day) : []), [day]);
  const solvedDays = new Set((saved?.daily ?? []).filter((item) => item.solved).map((item) => item.day));

  function openPuzzle(id: string, daily = false) {
    const puzzle = puzzles.find((item) => item.id === id);
    if (!puzzle) return;
    setCurrentId(id);
    setFen(puzzle.fen);
    setSans([]);
    setReveal(null);
    setLastMove(null);
    setDailyMode(daily);
    setLocked(false);
    setStartedAt(Date.now());
    setNow(Date.now());
    setMessage(puzzle.prompt);
  }

  async function submit(extra: { fail?: boolean; reveal?: boolean; move?: { from: Square; to: Square; promotion?: "q" | "r" | "b" | "n" } }) {
    if (!current || busy) return;
    setBusy(true);
    const timeMs = startedAt ? Date.now() - startedAt : 0;
    try {
      const response = await fetch("/api/puzzles/attempt", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          puzzleId: current.id,
          sans,
          move: extra.move,
          mode,
          timeMs,
          daily: dailyMode,
          reveal: extra.reveal === true,
          fail: extra.fail === true,
        }),
      });
      const data = await response.json();
      if (!data.ok) {
        setMessage(data.message || "Ход не проверен.");
        return;
      }
      if (data.status === "continue") {
        setFen(data.fen);
        setSans(data.sans);
        setMessage("Верно. Продолжайте решение.");
        if (extra.move) setLastMove({ from: extra.move.from, to: extra.move.to });
        return;
      }
      if (data.status === "solved") {
        setFen(data.fen);
        setSans(data.sans);
        setReveal({ solution: data.solution, explanation: data.explanation, continuation: data.continuation });
        setLocked(true);
        setMessage("Задача решена.");
        if (!signedIn) setSaved(rememberGuest(current.id, day, dailyMode, true, timeMs));
        else {
          const fresh = await fetch("/api/puzzles", { cache: "no-store" }).then((response) => response.json());
          if (fresh.ok) setSaved(fresh.saved);
        }
        return;
      }
      setReveal(null);
      setLocked(true);
      setMessage(data.message || "Решение неверное.");
      if (data.status === "revealed") {
        setReveal({ solution: data.solution, explanation: data.explanation, continuation: data.continuation });
        setMessage("Решение открыто. Эту задачу можно пройти ещё раз.");
      }
      if (!signedIn) setSaved(rememberGuest(current.id, day, dailyMode, false, timeMs));
      else {
        const fresh = await fetch("/api/puzzles", { cache: "no-store" }).then((response) => response.json());
        if (fresh.ok) setSaved(fresh.saved);
      }
    } catch {
      setMessage("Не удалось проверить ход.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5">
          <p className="eyebrow">Задача дня</p>
          <h2 className="display mt-2 text-2xl">{day || "Загружаем дату…"}</h2>
          <p className="muted mt-2 text-sm leading-6">Дата считается по Москве. Решение показывается после вашего ответа или по кнопке.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={!dailyId} onClick={() => dailyId && openPuzzle(dailyId, true)}>
              Открыть задачу дня
            </button>
            <button type="button" className={mode === "untimed" ? "btn btn-primary" : "btn btn-secondary"} onClick={() => setMode("untimed")}>
              Без времени
            </button>
            <button type="button" className={mode === "speed" ? "btn btn-primary" : "btn btn-secondary"} onClick={() => setMode("speed")}>
              На скорость
            </button>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div><dt className="muted">Серия</dt><dd className="font-bold">{saved?.stats.currentStreak ?? 0}</dd></div>
            <div><dt className="muted">Рекорд серии</dt><dd className="font-bold">{saved?.stats.bestStreak ?? 0}</dd></div>
            <div><dt className="muted">Решено</dt><dd className="font-bold">{saved?.stats.solved ?? 0}</dd></div>
            <div><dt className="muted">Лучшее время</dt><dd className="font-bold">{saved?.stats.bestTimeMs != null ? `${Math.round(saved.stats.bestTimeMs / 1000)} с` : "—"}</dd></div>
          </dl>
          <div className="mt-4 grid grid-cols-7 gap-1">
            {calendar.map((item) => (
              <div key={item} className={`rounded-lg px-1 py-2 text-center text-xs ${solvedDays.has(item) ? "bg-[var(--pine)] text-white" : "bg-black/5"}`}>
                {Number(item.slice(8))}
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2">
            {(saved?.rewards ?? []).length === 0 ? <p className="muted text-sm">Знаки за регулярность появятся после серии. Они ничего не меняют в силе игры.</p> : null}
            {(saved?.rewards ?? []).map((reward) => (
              <p key={reward.id} className="text-sm"><strong>{reward.title}.</strong> {reward.note}</p>
            ))}
          </div>
          {!signedIn ? <p className="muted mt-3 text-sm">Без входа прогресс хранится в этом браузере.</p> : null}
        </Card>

        <Card className="p-5">
          <p className="eyebrow">Повтор</p>
          <h2 className="display mt-2 text-2xl">Ошибки</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(saved?.retry ?? []).length === 0 ? <p className="muted text-sm">Неверных задач пока нет.</p> : null}
            {(saved?.retry ?? []).map((id) => {
              const puzzle = puzzles.find((item) => item.id === id);
              return (
                <button key={id} type="button" className="btn btn-secondary max-w-full text-left" onClick={() => openPuzzle(id)}>
                  Повторить: {puzzle ? `${themeLabels[puzzle.theme]} · ${difficultyLabels[puzzle.difficulty]}. ${puzzle.prompt}` : "задачу"}
                </button>
              );
            })}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              Тема
              <select className="rounded-xl border border-[var(--line)] bg-white px-3 py-2" value={theme} onChange={(event) => setTheme(event.target.value as PuzzleTheme | "all")}>
                <option value="all">Все темы</option>
                {puzzleThemes.map((item) => <option key={item} value={item}>{themeLabels[item]}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              Сложность
              <select className="rounded-xl border border-[var(--line)] bg-white px-3 py-2" value={difficulty} onChange={(event) => setDifficulty(event.target.value as PuzzleDifficulty | "all")}>
                <option value="all">Все уровни</option>
                {puzzleDifficulties.map((item) => <option key={item} value={item}>{difficultyLabels[item]}</option>)}
              </select>
            </label>
          </div>
        </Card>
      </div>

      {current ? (
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">{themeLabels[current.theme]} · {difficultyLabels[current.difficulty]}</p>
              <h2 className="display mt-2 text-2xl">{current.side === "w" ? "Ход белых" : "Ход чёрных"}</h2>
              <p className="muted mt-2 text-sm leading-6">{message}</p>
            </div>
            {mode === "speed" ? <p className="font-bold">{Math.max(0, Math.ceil((limit - elapsed) / 1000))} с</p> : null}
          </div>
          <div className="mt-4">
            <PuzzleBoard
              fen={fen || current.fen}
              orientation={current.side === "b" ? "black" : "white"}
              disabled={busy || locked || Boolean(reveal)}
              lastMove={lastMove}
              onMove={(move) => void submit({ move })}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => openPuzzle(current.id, dailyMode)}>Начать сначала</button>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void submit({ reveal: true })}>Показать решение</button>
          </div>
          {reveal ? (
            <div className="mt-4 grid gap-2 text-sm leading-6">
              <p><strong>Решение.</strong> {reveal.solution.join(" ")}</p>
              <p><strong>Почему это работает.</strong> {reveal.explanation}</p>
              <p><strong>Продолжение.</strong> {reveal.continuation}</p>
            </div>
          ) : null}
        </Card>
      ) : null}

      {filtered.length === 0 ? <p className="muted text-sm">По этому фильтру задач пока нет.</p> : null}
      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((puzzle) => {
          const row = saved?.progress.find((item) => item.puzzleId === puzzle.id);
          return (
            <button key={puzzle.id} type="button" className="card p-4 text-left" onClick={() => openPuzzle(puzzle.id)}>
              <p className="eyebrow">{themeLabels[puzzle.theme]} · {difficultyLabels[puzzle.difficulty]}</p>
              <p className="mt-2 text-sm leading-6">{puzzle.prompt}</p>
              <p className="muted mt-2 text-xs">{row?.solved ? "Решена" : row?.failed ? "Нужен повтор" : "Ещё не решена"}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
