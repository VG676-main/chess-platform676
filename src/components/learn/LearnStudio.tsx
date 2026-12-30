"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Square } from "chess.js";
import { PuzzleBoard } from "@/components/puzzles/PuzzleBoard";
import { Card } from "@/components/ui/Card";

type Drill = { id: string; kind: "strategy" | "endgame" | "calculation"; title: string; fen: string; prompt: string };
type Replay = { historyId: string; ply: number; fen: string; played: string; bestSan: string; explanation: string };

const labels = { strategy: "Стратегия", endgame: "Эндшпиль", calculation: "Расчёт" } as const;
const GUEST_KEY = "larpchess_training_progress";

export function LearnStudio() {
  const [drills, setDrills] = useState<Drill[]>([]);
  const [kind, setKind] = useState<Drill["kind"] | "all">("all");
  const [solved, setSolved] = useState<string[]>([]);
  const [current, setCurrent] = useState<Drill | null>(null);
  const [fen, setFen] = useState("");
  const [sans, setSans] = useState<string[]>([]);
  const [message, setMessage] = useState("Выберите упражнение.");
  const [reveal, setReveal] = useState("");
  const [locked, setLocked] = useState(false);
  const [replays, setReplays] = useState<Replay[]>([]);
  const [replay, setReplay] = useState<Replay | null>(null);

  useEffect(() => {
    void fetch("/api/training", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!data.ok) return;
        setDrills(data.drills);
        if (data.signedIn) setSolved(data.progress.filter((row: { solved: boolean }) => row.solved).map((row: { itemId: string }) => row.itemId));
        else {
          try {
            setSolved(JSON.parse(window.localStorage.getItem(GUEST_KEY) || "[]") as string[]);
          } catch {
            setSolved([]);
          }
        }
      });
    void fetch("/api/coach", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (data.ok) setReplays(data.report.replays ?? []);
      });
  }, []);

  function openDrill(drill: Drill) {
    setReplay(null);
    setCurrent(drill);
    setFen(drill.fen);
    setSans([]);
    setReveal("");
    setLocked(false);
    setMessage(drill.prompt);
  }

  function remember(id: string) {
    const next = [...new Set([...solved, id])];
    setSolved(next);
    window.localStorage.setItem(GUEST_KEY, JSON.stringify(next));
  }

  async function submit(move: { from: Square; to: Square; promotion?: "q" | "r" | "b" | "n" }) {
    if (replay) {
      const response = await fetch("/api/coach/replay", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ historyId: replay.historyId, ply: replay.ply, from: move.from, to: move.to, promotion: move.promotion }),
      });
      const data = await response.json();
      setMessage(data.explanation || data.message || "Ход не проверен.");
      if (data.status === "solved" || data.status === "wrong") setLocked(true);
      return;
    }
    if (!current || locked) return;
    const response = await fetch("/api/training/attempt", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ drillId: current.id, sans, move }),
    });
    const data = await response.json();
    if (!data.ok) {
      setMessage(data.message || "Ход не проверен.");
      return;
    }
    if (data.status === "continue") {
      setFen(data.fen);
      setSans(data.sans);
      setMessage("Верно. Продолжайте.");
      return;
    }
    if (data.status === "solved") {
      setFen(data.fen);
      setSans(data.sans);
      setLocked(true);
      setReveal(`${data.solution.join(" ")}. ${data.explanation}`);
      setMessage("Упражнение пройдено.");
      remember(current.id);
      return;
    }
    setMessage(data.message || "Ход не подходит.");
  }

  async function showSolution() {
    if (!current) return;
    const response = await fetch("/api/training/attempt", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ drillId: current.id, reveal: true }),
    });
    const data = await response.json();
    if (data.ok) {
      setReveal(`${data.solution.join(" ")}. ${data.explanation}`);
      setLocked(true);
      setMessage("Решение открыто.");
    }
  }

  const visible = drills.filter((drill) => kind === "all" || drill.kind === kind);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {(["all", "strategy", "endgame", "calculation"] as const).map((item) => (
          <button key={item} type="button" className={kind === item ? "btn btn-primary" : "btn btn-secondary"} onClick={() => setKind(item)}>
            {item === "all" ? "Все" : labels[item]}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {visible.map((drill) => (
          <button key={drill.id} type="button" className="card p-4 text-left" onClick={() => openDrill(drill)}>
            <p className="eyebrow">{labels[drill.kind]}</p>
            <p className="mt-2 font-bold">{drill.title}</p>
            <p className="muted mt-2 text-sm">{drill.prompt}</p>
            <p className="muted mt-2 text-xs">{solved.includes(drill.id) ? "Пройдено" : "Ещё не пройдено"}</p>
          </button>
        ))}
      </div>
      {current || replay ? (
        <Card className="p-5">
          <p className="eyebrow">{replay ? "Повтор своей ошибки" : current ? labels[current.kind] : ""}</p>
          <h2 className="display mt-2 text-2xl">{replay ? `В партии сыграно ${replay.played}` : current?.title}</h2>
          <p className="muted mt-2 text-sm leading-6">{message}</p>
          <div className="mt-4">
            <PuzzleBoard
              fen={fen || replay?.fen || current?.fen || ""}
              orientation="white"
              disabled={locked}
              lastMove={null}
              onMove={(move) => void submit(move)}
            />
          </div>
          {current ? (
            <button type="button" className="btn btn-secondary mt-4" onClick={() => void showSolution()}>Показать решение</button>
          ) : null}
          {reveal ? <p className="mt-3 text-sm leading-6">{reveal}</p> : null}
        </Card>
      ) : null}
      <Card className="p-5">
        <p className="eyebrow">Тренировочная партия</p>
        <h2 className="display mt-2 text-2xl">Сыграть с ботом</h2>
        <p className="muted mt-2 text-sm leading-6">После упражнений можно проверить план в партии против бота. Разбор этой партии потом попадёт в статистику.</p>
        <Link href="/bots" className="btn btn-primary mt-4">Открыть ботов</Link>
      </Card>
      <Card className="p-5">
        <p className="eyebrow">Свои партии</p>
        <h2 className="display mt-2 text-2xl">Повторить ошибку</h2>
        {replays.length === 0 ? <p className="muted mt-3 text-sm">Ошибки появятся после входа и сохранённого разбора партии.</p> : null}
        <div className="mt-3 flex flex-wrap gap-2">
          {replays.map((item) => (
            <button
              key={`${item.historyId}-${item.ply}`}
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setCurrent(null);
                setReplay(item);
                setFen(item.fen);
                setLocked(false);
                setReveal("");
                setMessage(`В партии был ход ${item.played}. Найдите ход, который указал разбор.`);
              }}
            >
              Ход {item.ply}: {item.played}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
