"use client";

import { useEffect, useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { PuzzleBoard } from "@/components/puzzles/PuzzleBoard";
import { Card } from "@/components/ui/Card";
import { fenAfter, nextBookMove } from "@/lib/openings/library";

type OpeningCard = {
  id: string;
  name: string;
  familyLabel: string;
  idea: string;
  moves: string[];
};

type BookRow = { lineId: string; note: string; favorite: boolean };

const GUEST_KEY = "larpchess_opening_book";

function readGuest(): BookRow[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(GUEST_KEY) || "[]") as BookRow[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function OpeningStudio() {
  const [openings, setOpenings] = useState<OpeningCard[]>([]);
  const [book, setBook] = useState<BookRow[]>([]);
  const [played, setPlayed] = useState<{ name: string; games: number; wins: number }[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [family, setFamily] = useState("all");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [ply, setPly] = useState(0);
  const [training, setTraining] = useState(false);
  const [fen, setFen] = useState(fenAfter([], 0));
  const [message, setMessage] = useState("Выберите дебют и пройдите линию на доске.");
  const [note, setNote] = useState("");

  useEffect(() => {
    void fetch("/api/openings", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!data.ok) return;
        setOpenings(data.openings);
        setSignedIn(Boolean(data.signedIn));
        setPlayed(data.played ?? []);
        setBook(data.signedIn ? data.book : readGuest());
      })
      .catch(() => setMessage("Дебюты загрузить не удалось."));
  }, []);

  const families = useMemo(() => ["all", ...new Set(openings.map((item) => item.familyLabel))], [openings]);
  const visible = openings.filter((item) => family === "all" || item.familyLabel === family);
  const current = openings.find((item) => item.id === currentId) ?? null;
  const saved = book.find((item) => item.lineId === currentId);

  function openLine(id: string, train = false) {
    const line = openings.find((item) => item.id === id);
    if (!line) return;
    setCurrentId(id);
    setPly(0);
    setTraining(train);
    setFen(fenAfter(line.moves, 0));
    setNote(book.find((item) => item.lineId === id)?.note ?? "");
    setMessage(train ? "Сыграйте следующий ход линии. Подсказка скрыта, пока вы не попросите её." : line.idea);
  }

  function showPly(next: number) {
    if (!current) return;
    const clamped = Math.max(0, Math.min(current.moves.length, next));
    setPly(clamped);
    setFen(fenAfter(current.moves, clamped));
  }

  async function saveBook() {
    if (!current) return;
    const row = { lineId: current.id, note, favorite: true };
    if (!signedIn) {
      const next = [...book.filter((item) => item.lineId !== current.id), row];
      window.localStorage.setItem(GUEST_KEY, JSON.stringify(next));
      setBook(next);
      setMessage("Дебют сохранён в этом браузере.");
      return;
    }
    const response = await fetch("/api/openings/book", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(row),
    });
    const data = await response.json();
    if (!data.ok) {
      setMessage(data.message || "Книгу сохранить не удалось.");
      return;
    }
    setBook((currentBook) => [...currentBook.filter((item) => item.lineId !== current.id), row]);
    setMessage("Дебют сохранён в личной книге.");
  }

  function onMove(move: { from: Square; to: Square; promotion?: "q" | "r" | "b" | "n" }) {
    if (!current || !training) return;
    const expected = nextBookMove(current, ply);
    if (!expected) return;
    const gameFen = fenAfter(current.moves, ply);
    const played = playSan(gameFen, move);
    if (!played) {
      setMessage("Так пойти нельзя.");
      return;
    }
    if (played !== expected) {
      setMessage("Этот ход не из выбранной линии. Можно попробовать ещё раз или открыть подсказку.");
      return;
    }
    const next = ply + 1;
    setPly(next);
    setFen(fenAfter(current.moves, next));
    setMessage(next >= current.moves.length ? "Линия пройдена." : "Верно. Продолжайте линию.");
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <p className="eyebrow">Библиотека</p>
          <h2 className="display mt-2 text-2xl">Дебюты</h2>
          <label className="mt-4 grid gap-1 text-sm">
            Семейство
            <select className="rounded-xl border border-[var(--line)] bg-white px-3 py-2" value={family} onChange={(event) => setFamily(event.target.value)}>
              {families.map((item) => <option key={item} value={item}>{item === "all" ? "Все семейства" : item}</option>)}
            </select>
          </label>
          <div className="mt-4 grid max-h-[28rem] gap-2 overflow-auto">
            {visible.map((line) => (
              <button key={line.id} type="button" className="card p-3 text-left" onClick={() => openLine(line.id)}>
                <p className="font-bold">{line.name}</p>
                <p className="muted mt-1 text-xs">{line.familyLabel} · {line.moves.join(" ")}</p>
              </button>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Личная книга</p>
          <h2 className="display mt-2 text-2xl">{current?.name ?? "Выберите линию"}</h2>
          <p className="muted mt-2 text-sm leading-6">{message}</p>
          {current ? (
            <>
              <div className="mt-4">
                <PuzzleBoard fen={fen} orientation="white" disabled={!training} lastMove={null} onMove={onMove} />
              </div>
              <p className="mt-3 text-sm">{training ? "Ходы линии скрыты." : current.moves.slice(0, ply).join(" ") || "Начальная позиция"}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => showPly(ply - 1)}>Назад</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setTraining(false); showPly(ply + 1); }}>Следующий ход</button>
                <button type="button" className="btn btn-primary" onClick={() => openLine(current.id, true)}>Тренировать</button>
                <button type="button" className="btn btn-secondary" onClick={() => setMessage(`Следующий ход линии: ${nextBookMove(current, ply) ?? "линия закончена"}.`)}>Подсказка</button>
              </div>
              <label className="mt-4 grid gap-1 text-sm">
                Заметка
                <textarea className="min-h-20 rounded-xl border border-[var(--line)] bg-white px-3 py-2" value={note} onChange={(event) => setNote(event.target.value)} />
              </label>
              <button type="button" className="btn btn-primary mt-3" onClick={() => void saveBook()}>
                {saved ? "Обновить книгу" : "Сохранить в книгу"}
              </button>
            </>
          ) : null}
        </Card>
      </div>
      <Card className="p-5">
        <p className="eyebrow">Ваши партии</p>
        <h2 className="display mt-2 text-2xl">Какие дебюты встречались</h2>
        {played.length === 0 ? <p className="muted mt-3 text-sm">После входа здесь появятся дебюты из сохранённых партий.</p> : null}
        <ul className="mt-3 grid gap-2">
          {played.map((item) => (
            <li key={item.name} className="text-sm">{item.name}: партий {item.games}, побед {item.wins}</li>
          ))}
        </ul>
        {book.length > 0 ? (
          <div className="mt-4 grid gap-2">
            <p className="muted text-sm">В книге линий: {book.length}.</p>
            {book.map((row) => {
              const line = openings.find((item) => item.id === row.lineId);
              return (
                <button key={row.lineId} type="button" className="card p-3 text-left" onClick={() => openLine(row.lineId)}>
                  <p className="font-bold">{line?.name ?? row.lineId}</p>
                  {row.note ? <p className="muted mt-1 text-sm">{row.note}</p> : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </Card>
    </div>
  );
}

function playSan(fen: string, move: { from: Square; to: Square; promotion?: string }) {
  try {
    const game = new Chess(fen);
    return game.move({ from: move.from, to: move.to, promotion: move.promotion || undefined })?.san ?? null;
  } catch {
    return null;
  }
}
