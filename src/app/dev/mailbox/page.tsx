import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { withDatabase } from "@/server/db";
import { isDevelopmentMailboxEnabled } from "@/server/mail";

export const metadata: Metadata = {
  title: "Локальная почта",
};

export default function DevMailboxPage() {
  return (
    <div className="page-shell">
      <Suspense fallback={<p className="muted">Загружаем письма…</p>}>
        <MailboxContent />
      </Suspense>
    </div>
  );
}

async function MailboxContent() {
  if (!isDevelopmentMailboxEnabled()) {
    notFound();
  }

  const messages = await withDatabase((prisma) =>
    prisma.emailOutbox.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  );

  return (
    <div className="grid gap-4">
      <div>
        <p className="eyebrow">Только разработка</p>
        <h1 className="display mt-2 text-4xl">Локальный почтовый ящик</h1>
        <p className="muted mt-2 text-sm leading-6">
          Здесь видны письма, пока почтовый сервис не подключён. В рабочей сборке эта страница закрыта.
        </p>
      </div>
      {messages.length === 0 ? (
        <Card className="p-5">
          <p className="muted text-sm">Писем пока нет.</p>
        </Card>
      ) : (
        messages.map((message) => (
          <Card key={message.id} className="p-5">
            <p className="text-sm font-bold">{message.subject}</p>
            <p className="muted mt-1 text-sm">{message.recipient}</p>
            <pre className="mt-3 whitespace-pre-wrap text-sm leading-6">{message.body}</pre>
          </Card>
        ))
      )}
    </div>
  );
}
