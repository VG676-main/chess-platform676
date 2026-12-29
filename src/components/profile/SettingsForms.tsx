"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { AvailabilityHint } from "@/components/auth/AvailabilityHint";
import { updateAvatarAction, updateProfileAction } from "@/server/actions";

const initialState = { ok: false, message: "" };

export function ProfileSettingsForm({
  nickname,
  bio,
  profileVisibility,
  showStats,
  showBio,
  showRatingHistory,
  showGameHistory,
}: {
  nickname: string;
  bio: string;
  profileVisibility: string;
  showStats: boolean;
  showBio: boolean;
  showRatingHistory: boolean;
  showGameHistory: boolean;
}) {
  const [nextNickname, setNextNickname] = useState(nickname);
  const [visibility, setVisibility] = useState(profileVisibility);
  const [statsVisible, setStatsVisible] = useState(showStats);
  const [bioVisible, setBioVisible] = useState(showBio);
  const [ratingVisible, setRatingVisible] = useState(showRatingHistory);
  const [historyVisible, setHistoryVisible] = useState(showGameHistory);
  const [state, action, pending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => {
      const result = await updateProfileAction(formData);
      if (result.ok) {
        setNextNickname(String(formData.get("nickname") ?? ""));
        setVisibility(String(formData.get("profileVisibility") ?? "public"));
        setStatsVisible(formData.get("showStats") === "on");
        setBioVisible(formData.get("showBio") === "on");
        setRatingVisible(formData.get("showRatingHistory") === "on");
        setHistoryVisible(formData.get("showGameHistory") === "on");
      }
      return result;
    },
    initialState,
  );

  return (
    <form
      className="card p-6"
      action={action}
      onReset={(event) => event.preventDefault()}
    >
      <h2 className="display text-3xl">Профиль</h2>
      <div className="mt-5 flex flex-col gap-4">
        <label className="field">
          <span>Никнейм</span>
          <input
            name="nickname"
            value={nextNickname}
            onChange={(event) => setNextNickname(event.target.value)}
          />
          <AvailabilityHint field="nickname" value={nextNickname} />
        </label>
        <label className="field">
          <span>Описание</span>
          <textarea
            name="bio"
            defaultValue={bio}
            rows={4}
            className="w-full rounded-[14px] border border-[var(--line-strong)] bg-white px-3 py-3"
          />
        </label>
        <label className="field">
          <span>Приватность профиля</span>
          <select
            name="profileVisibility"
            value={visibility}
            onChange={(event) => setVisibility(event.target.value)}
            className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
          >
            <option value="public">Открытый профиль</option>
            <option value="private">Закрытый профиль</option>
          </select>
        </label>
        <label className="flex items-center gap-3 text-sm font-bold">
          <input
            type="checkbox"
            name="showStats"
            checked={statsVisible}
            onChange={(event) => setStatsVisible(event.target.checked)}
          />
          Показывать статистику другим
        </label>
        <label className="flex items-center gap-3 text-sm font-bold">
          <input
            type="checkbox"
            name="showBio"
            checked={bioVisible}
            onChange={(event) => setBioVisible(event.target.checked)}
          />
          Показывать описание другим
        </label>
        <label className="flex items-center gap-3 text-sm font-bold">
          <input
            type="checkbox"
            name="showRatingHistory"
            checked={ratingVisible}
            onChange={(event) => setRatingVisible(event.target.checked)}
          />
          Показывать график рейтинга другим
        </label>
        <label className="flex items-center gap-3 text-sm font-bold">
          <input
            type="checkbox"
            name="showGameHistory"
            checked={historyVisible}
            onChange={(event) => setHistoryVisible(event.target.checked)}
          />
          Показывать историю партий другим
        </label>
      </div>
      <button type="submit" className="btn btn-primary mt-6" disabled={pending}>
        {pending ? "Сохраняем…" : "Сохранить изменения"}
      </button>
      {state.message ? (
        <p className={`mt-4 text-sm ${state.ok ? "text-[var(--pine-deep)]" : "text-[var(--clay)]"}`} role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function AvatarSettingsForm({
  accountId,
  hasAvatar,
}: {
  accountId: string;
  hasAvatar: boolean;
}) {
  const router = useRouter();
  const [previewReady, setPreviewReady] = useState(hasAvatar);
  const [state, action, pending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => {
      const result = await updateAvatarAction(formData);
      if (result.ok) {
        setPreviewReady(true);
        router.refresh();
      }
      return result;
    },
    initialState,
  );

  return (
    <form className="card p-6" action={action}>
      <h2 className="display text-3xl">Аватар</h2>
      <div className="mt-4 grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-[var(--pine-soft)]">
        {previewReady ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/avatars/${accountId}?v=${state.ok ? "1" : "0"}`}
            alt="Текущий аватар"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-sm text-[var(--muted)]">Нет</span>
        )}
      </div>
      <label className="field mt-4">
        <span>Новое изображение</span>
        <input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" />
      </label>
      <p className="muted mt-2 text-sm">JPEG, PNG или WebP, до 1 МБ.</p>
      <button type="submit" className="btn btn-secondary mt-4" disabled={pending}>
        {pending ? "Загружаем…" : "Загрузить аватар"}
      </button>
      {state.message ? (
        <p className={`mt-4 text-sm ${state.ok ? "text-[var(--pine-deep)]" : "text-[var(--clay)]"}`} role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
