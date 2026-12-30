import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { withDatabase } from "@/server/db";

export type MailResult = {
  delivered: boolean;
  stored: boolean;
  storedForDevelopment: boolean;
};

export const VERIFICATION_SUBJECT = "Подтвердите почту на Larpchess";

export async function absoluteUrl(pathname: string): Promise<string> {
  if (process.env.APP_URL) {
    return `${process.env.APP_URL.replace(/\/$/, "")}${pathname}`;
  }

  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "http";
  if (host) {
    return `${proto}://${host}${pathname}`;
  }

  return `http://localhost:3000${pathname}`;
}

export function isDevelopmentMailboxEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

export async function sendMail(input: {
  to: string;
  subject: string;
  body: string;
}): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;

  if (apiKey && from) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.body,
      }),
    });

    if (!response.ok) {
      await storeMail(input);
      return {
        delivered: false,
        stored: true,
        storedForDevelopment: isDevelopmentMailboxEnabled(),
      };
    }
    return { delivered: true, stored: false, storedForDevelopment: false };
  }

  await storeMail(input);
  return {
    delivered: false,
    stored: true,
    storedForDevelopment: isDevelopmentMailboxEnabled(),
  };
}

async function storeMail(input: { to: string; subject: string; body: string }) {
  await withDatabase((prisma) =>
    prisma.emailOutbox.create({
      data: {
        id: randomUUID(),
        recipient: input.to,
        subject: input.subject,
        body: input.body,
      },
    }),
  );
}

export async function pendingVerificationLink(email: string): Promise<string | null> {
  const message = await withDatabase((prisma) =>
    prisma.emailOutbox.findFirst({
      where: { recipient: email, subject: VERIFICATION_SUBJECT },
      orderBy: { createdAt: "desc" },
    }),
  );
  if (!message) return null;
  const match = message.body.match(/https?:\/\/\S+/);
  if (!match) return null;
  try {
    const url = new URL(match[0]);
    return `${url.pathname}${url.search}`;
  } catch {
    return null;
  }
}
