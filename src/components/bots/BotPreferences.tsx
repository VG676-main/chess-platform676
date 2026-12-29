"use client";

import { useState } from "react";

export function BotPreferences({
  adaptiveEnabled,
  botDialogues,
}: {
  adaptiveEnabled: boolean;
  botDialogues: boolean;
}) {
  const [adaptive, setAdaptive] = useState(adaptiveEnabled);
  const [dialogues, setDialogues] = useState(botDialogues);
  const [message, setMessage] = useState<string | null>(null);

  async function save(next: { adaptiveEnabled?: boolean; botDialogues?: boolean }) {
    const response = await fetch("/api/bots/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    setMessage(response.ok ? "Настройки сохранены." : "Не удалось сохранить настройки.");
  }

  return (
    <div className="mt-4 grid gap-2 text-sm">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={adaptive}
          onChange={(event) => {
            setAdaptive(event.target.checked);
            void save({ adaptiveEnabled: event.target.checked });
          }}
        />
        Адаптивная сила
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={dialogues}
          onChange={(event) => {
            setDialogues(event.target.checked);
            void save({ botDialogues: event.target.checked });
          }}
        />
        Короткие реплики бота
      </label>
      {message ? <p className="muted">{message}</p> : null}
    </div>
  );
}
