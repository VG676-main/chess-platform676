"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";

type Report = {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  analyzed: number;
  accuracy: number | null;
  puzzlesSolved: number;
  trainingSolved: number;
  dailyStreak: number;
  strengths: string[];
  weaknesses: string[];
  nullLine: string;
  openings: { name: string; games: number; wins: number }[];
};

type PlanItem = { id: string; title: string; detail: string; href: string };

export function CoachStudio() {
  const [signedIn, setSignedIn] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [plan, setPlan] = useState<PlanItem[]>([]);
  const [message, setMessage] = useState("Загружаем статистику…");

  useEffect(() => {
    void fetch("/api/coach", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!data.ok) {
          setMessage("Статистику загрузить не удалось.");
          return;
        }
        setSignedIn(Boolean(data.signedIn));
        setReport(data.report);
        setPlan(data.plan);
        setMessage("");
      })
      .catch(() => setMessage("Статистику загрузить не удалось."));
  }, []);

  return (
    <div className="grid gap-4">
      <section className="rounded-[28px] bg-black px-5 py-6 text-white">
        <div className="flex items-center gap-4">
          <div className="flex gap-3" aria-hidden="true">
            <span className="block h-8 w-5 rounded-full bg-white" />
            <span className="block h-8 w-5 rounded-full bg-white" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">Тренер</p>
            <h2 className="display mt-1 text-3xl text-white">Null</h2>
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-white/90">{report?.nullLine ?? "Смотрю ваши партии и задачи."}</p>
      </section>

      {message ? <p className="muted text-sm">{message}</p> : null}
      {!signedIn ? <p className="muted text-sm">Без входа Null видит только общий план. Партии и разборы появятся после входа.</p> : null}

      {report ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <p className="eyebrow">Статистика</p>
            <h2 className="display mt-2 text-2xl">Партии и задачи</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="muted">Партии</dt><dd className="font-bold">{report.games}</dd></div>
              <div><dt className="muted">Победы</dt><dd className="font-bold">{report.wins}</dd></div>
              <div><dt className="muted">Поражения</dt><dd className="font-bold">{report.losses}</dd></div>
              <div><dt className="muted">Ничьи</dt><dd className="font-bold">{report.draws}</dd></div>
              <div><dt className="muted">Разобрано</dt><dd className="font-bold">{report.analyzed}</dd></div>
              <div><dt className="muted">Точность</dt><dd className="font-bold">{report.accuracy == null ? "нет разбора" : `${report.accuracy.toFixed(1)}%`}</dd></div>
              <div><dt className="muted">Задачи</dt><dd className="font-bold">{report.puzzlesSolved}</dd></div>
              <div><dt className="muted">Тренировки</dt><dd className="font-bold">{report.trainingSolved}</dd></div>
            </dl>
          </Card>
          <Card className="p-5">
            <p className="eyebrow">Профиль игрока</p>
            <h2 className="display mt-2 text-2xl">Сильные стороны и ошибки</h2>
            <ul className="mt-3 grid gap-2 text-sm leading-6">
              {report.strengths.map((item) => <li key={item}>{item}</li>)}
              {report.weaknesses.map((item) => <li key={item}>{item}</li>)}
            </ul>
            {report.openings.length > 0 ? (
              <ul className="mt-4 grid gap-1 text-sm">
                {report.openings.map((item) => <li key={item.name}>{item.name}: {item.games}</li>)}
              </ul>
            ) : null}
          </Card>
        </div>
      ) : null}

      <Card className="p-5">
        <p className="eyebrow">Личный план</p>
        <h2 className="display mt-2 text-2xl">Что сделать дальше</h2>
        <ul className="mt-4 grid gap-3">
          {plan.map((item) => (
            <li key={item.id} className="rounded-2xl bg-[var(--pine-soft)] px-4 py-3">
              <Link href={item.href} className="font-bold">{item.title}</Link>
              <p className="muted mt-1 text-sm">{item.detail}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
