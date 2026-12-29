"use client";

import { useEffect, useState } from "react";

export function AvailabilityHint({
  field,
  value,
}: {
  field: "email" | "nickname";
  value: string;
}) {
  const trimmed = value.trim();
  const [result, setResult] = useState({ value: "", message: "" });

  useEffect(() => {
    if (!trimmed) {
      return;
    }

    const handle = window.setTimeout(async () => {
      const params = new URLSearchParams({ [field]: trimmed });
      const response = await fetch(`/api/availability?${params.toString()}`);
      const data = (await response.json()) as {
        error?: string;
        emailTaken?: boolean;
        nicknameTaken?: boolean;
      };

      if (!response.ok) {
        setResult({
          value: trimmed,
          message: data.error ?? "Не удалось проверить значение.",
        });
        return;
      }

      if (field === "email") {
        setResult({
          value: trimmed,
          message: data.emailTaken ? "Эта почта уже занята." : "Почта свободна.",
        });
      } else {
        setResult({
          value: trimmed,
          message: data.nicknameTaken
            ? "Этот никнейм уже занят."
            : "Никнейм можно использовать.",
        });
      }
    }, 350);

    return () => window.clearTimeout(handle);
  }, [field, trimmed]);

  if (!trimmed || result.value !== trimmed || !result.message) {
    return null;
  }

  const taken = result.message.includes("занят") || result.message.includes("занята");
  return (
    <p className={`text-sm ${taken ? "text-[var(--clay)]" : "text-[var(--pine-deep)]"}`}>
      {result.message}
    </p>
  );
}
