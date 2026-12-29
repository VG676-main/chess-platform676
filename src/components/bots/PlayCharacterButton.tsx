"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PlayCharacterButton({ characterId }: { characterId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setPending(true);
    setError(null);
    const response = await fetch("/api/bots/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "character", characterId, color: "white" }),
    });
    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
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
    <div>
      <button type="button" className="btn btn-primary" onClick={start} disabled={pending}>
        {pending ? "Готовим партию…" : "Сыграть"}
      </button>
      {error ? <p className="mt-2 text-sm text-[var(--clay)]">{error}</p> : null}
    </div>
  );
}
