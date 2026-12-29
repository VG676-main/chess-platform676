import type { Metadata } from "next";
import { Suspense } from "react";
import { InvitePanel } from "@/components/matches/InvitePanel";
import { responseLimitLabel } from "@/lib/matches/deadline";
import { getInvitePreview } from "@/server/matches";
import { getSessionAccount } from "@/server/session";

export const metadata: Metadata = {
  title: "Приглашение",
};

export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем приглашение…</p>}>
        <InviteContent params={params} />
      </Suspense>
    </div>
  );
}

async function InviteContent({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [preview, session] = await Promise.all([
    getInvitePreview(token),
    getSessionAccount(),
  ]);

  if (!preview) {
    return <p className="muted">Приглашение не найдено.</p>;
  }

  const colorLabel =
    preview.creatorColor === "white"
      ? "Создатель играет белыми"
      : preview.creatorColor === "black"
        ? "Создатель играет чёрными"
        : "Цвет будет выбран случайно";

  return (
    <InvitePanel
      token={token}
      signedIn={Boolean(session)}
      verified={Boolean(session?.emailVerified)}
      isCreator={session?.id === preview.creatorId}
      status={preview.status}
      creatorNickname={preview.creatorNickname}
      colorLabel={colorLabel}
      limitLabel={responseLimitLabel(preview.responseDays)}
      matchId={preview.id}
    />
  );
}
