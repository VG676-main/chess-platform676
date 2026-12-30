"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { MatchView } from "@/lib/matches/types";

export function CreateMatchForm() {
  const router = useRouter();
  const [color, setColor] = useState("random");
  const [responseDays, setResponseDays] = useState("none");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        color,
        responseDays: responseDays === "none" ? null : Number(responseDays),
      }),
    });
    const data = (await response.json()) as {
      ok: boolean;
      message?: string;
      match?: MatchView;
    };
    setPending(false);
    if (!response.ok || !data.match) {
      setMessage(data.message ?? "Не удалось создать партию.");
      return;
    }
    router.push(`/play/${data.match.id}`);
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <label className="field">
        <span>Цвет фигур</span>
        <select
          className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
          value={color}
          onChange={(event) => setColor(event.target.value)}
        >
          <option value="white">Белые</option>
          <option value="black">Чёрные</option>
          <option value="random">Случайный цвет</option>
        </select>
      </label>
      <label className="field">
        <span>Срок ответа</span>
        <select
          className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
          value={responseDays}
          onChange={(event) => setResponseDays(event.target.value)}
        >
          <option value="none">Без ограничения</option>
          <option value="1">1 день</option>
          <option value="3">3 дня</option>
          <option value="7">7 дней</option>
        </select>
      </label>
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Создаём…" : "Создать партию"}
      </button>
      {message ? <p className="text-sm text-[var(--clay)]">{message}</p> : null}
    </form>
  );
}
