import { randomUUID } from "node:crypto";
import { withDatabase } from "@/server/db";
import { absoluteUrl, sendMail, VERIFICATION_SUBJECT } from "@/server/mail";
import { hashPassword, verifyPassword } from "@/server/password";
import {
  createSession,
  destroyAccountSessions,
  destroySession,
  getSessionAccount,
} from "@/server/session";
import { createSecretToken, hashToken } from "@/server/tokens";
import { safeReturnPath } from "@/lib/return-path";
import { consumeReturnPath, rememberReturnPath } from "@/server/return-path";
import {
  normalizeEmail,
  normalizeNickname,
  validateBio,
  validateEmail,
  validateNickname,
  validatePassword,
} from "@/lib/validation";

const VERIFY_HOURS = 24;
const RESET_HOURS = 1;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LIMIT = 8;

export type ActionResult = {
  ok: boolean;
  message: string;
  redirectTo?: string;
};

async function issueToken(
  accountId: string,
  purpose: "verify_email" | "reset_password",
  hours: number,
): Promise<string> {
  const token = createSecretToken();
  await withDatabase(async (prisma) => {
    await prisma.authToken.updateMany({
      where: { accountId, purpose, usedAt: null },
      data: { usedAt: new Date() },
    });
    await prisma.authToken.create({
      data: {
        id: randomUUID(),
        accountId,
        purpose,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + hours * 60 * 60 * 1000),
      },
    });
  });
  return token;
}

async function deliverVerification(accountId: string, email: string) {
  const token = await issueToken(accountId, "verify_email", VERIFY_HOURS);
  const link = await absoluteUrl(`/verify-email?token=${token}`);
  return sendMail({
    to: email,
    subject: VERIFICATION_SUBJECT,
    body: `Чтобы подтвердить электронную почту, откройте ссылку:\n${link}\n\nСсылка действует 24 часа.`,
  });
}

export async function checkAvailability(input: {
  email?: string;
  nickname?: string;
}): Promise<{ emailTaken?: boolean; nicknameTaken?: boolean; error?: string }> {
  const result: { emailTaken?: boolean; nicknameTaken?: boolean; error?: string } =
    {};

  if (input.email !== undefined) {
    const emailError = validateEmail(input.email);
    if (emailError) {
      return { error: emailError };
    }
    const emailNormalized = normalizeEmail(input.email);
    const existing = await withDatabase((prisma) =>
      prisma.account.findUnique({
        where: { emailNormalized },
        select: { id: true },
      }),
    );
    result.emailTaken = Boolean(existing);
  }

  if (input.nickname !== undefined) {
    const nicknameError = validateNickname(input.nickname);
    if (nicknameError) {
      return { error: nicknameError };
    }
    const nicknameNormalized = normalizeNickname(input.nickname);
    const session = await getSessionAccount();
    const existing = await withDatabase((prisma) =>
      prisma.account.findUnique({
        where: { nicknameNormalized },
        select: { id: true },
      }),
    );
    result.nicknameTaken = Boolean(existing && existing.id !== session?.id);
  }

  return result;
}

export async function registerAccount(input: {
  email: string;
  nickname: string;
  password: string;
  next?: string;
}): Promise<ActionResult> {
  const emailError = validateEmail(input.email);
  if (emailError) return { ok: false, message: emailError };
  const nicknameError = validateNickname(input.nickname);
  if (nicknameError) return { ok: false, message: nicknameError };
  const passwordError = validatePassword(input.password);
  if (passwordError) return { ok: false, message: passwordError };

  const email = input.email.trim();
  const emailNormalized = normalizeEmail(email);
  const nickname = input.nickname.trim();
  const nicknameNormalized = normalizeNickname(nickname);

  const conflict = await withDatabase(async (prisma) => {
    const [emailOwner, nicknameOwner] = await Promise.all([
      prisma.account.findUnique({
        where: { emailNormalized },
        select: { id: true },
      }),
      prisma.account.findUnique({
        where: { nicknameNormalized },
        select: { id: true },
      }),
    ]);
    if (emailOwner) return "Эта электронная почта уже занята.";
    if (nicknameOwner) return "Этот никнейм уже занят.";
    return null;
  });

  if (conflict) {
    return { ok: false, message: conflict };
  }

  const accountId = randomUUID();
  const passwordHash = await hashPassword(input.password);

  try {
    await withDatabase(async (prisma) => {
      await prisma.account.create({
        data: {
          id: accountId,
          email,
          emailNormalized,
          nickname,
          nicknameNormalized,
          passwordHash,
          ratingHistory: {
            create: {
              id: randomUUID(),
              rating: 1200,
            },
          },
        },
      });
    });
  } catch {
    return {
      ok: false,
      message: "Не удалось создать аккаунт. Проверьте почту и никнейм.",
    };
  }

  const mail = await deliverVerification(accountId, email);
  await createSession(accountId);
  const next = safeReturnPath(input.next);
  await rememberReturnPath(next);
  const verifyPath = next
    ? `/verify-email?next=${encodeURIComponent(next)}`
    : "/verify-email";

  if (mail.delivered) {
    return {
      ok: true,
      message: "Аккаунт создан. Мы отправили письмо для подтверждения почты.",
      redirectTo: verifyPath,
    };
  }

  if (mail.storedForDevelopment) {
    return {
      ok: true,
      message:
        "Аккаунт создан. Письмо сохранено в локальном почтовом ящике для проверки.",
      redirectTo: verifyPath,
    };
  }

  if (mail.stored) {
    return {
      ok: true,
      message:
        "Аккаунт создан. Почтовый сервис ещё не подключён, поэтому ссылка для подтверждения показана на следующей странице.",
      redirectTo: verifyPath,
    };
  }

  return {
    ok: true,
    message:
      "Аккаунт создан, но письмо подтверждения сейчас отправить нельзя. Запросите его позже.",
    redirectTo: verifyPath,
  };
}

export async function loginAccount(input: {
  email: string;
  password: string;
  next?: string;
}): Promise<ActionResult> {
  const emailError = validateEmail(input.email);
  if (emailError) return { ok: false, message: emailError };
  if (!input.password) return { ok: false, message: "Введите пароль." };

  const emailNormalized = normalizeEmail(input.email);
  const recentFailures = await withDatabase((prisma) =>
    prisma.loginAttempt.count({
      where: {
        emailNormalized,
        createdAt: { gte: new Date(Date.now() - LOGIN_WINDOW_MS) },
      },
    }),
  );

  if (recentFailures >= LOGIN_LIMIT) {
    return {
      ok: false,
      message: "Слишком много попыток входа. Подождите 15 минут.",
    };
  }

  const account = await withDatabase((prisma) =>
    prisma.account.findUnique({ where: { emailNormalized } }),
  );
  const passwordOk = account
    ? await verifyPassword(input.password, account.passwordHash)
    : false;

  if (!account || !passwordOk) {
    await withDatabase((prisma) =>
      prisma.loginAttempt.create({
        data: { id: randomUUID(), emailNormalized },
      }),
    );
    return { ok: false, message: "Неверная почта или пароль." };
  }

  await withDatabase((prisma) =>
    prisma.loginAttempt.deleteMany({ where: { emailNormalized } }),
  );
  await createSession(account.id);
  const next = safeReturnPath(input.next);
  await rememberReturnPath(next);

  if (!account.emailVerifiedAt) {
    return {
      ok: true,
      message: "Вход выполнен. Подтвердите электронную почту.",
      redirectTo: next ? `/verify-email?next=${encodeURIComponent(next)}` : "/verify-email",
    };
  }

  return {
    ok: true,
    message: "Вход выполнен.",
    redirectTo: next ?? "/profile",
  };
}

export async function logoutAccount(): Promise<ActionResult> {
  await destroySession();
  return { ok: true, message: "Вы вышли из аккаунта.", redirectTo: "/" };
}

export async function verifyEmailToken(
  token: string,
  next?: string,
): Promise<ActionResult> {
  if (!token) {
    return { ok: false, message: "Ссылка подтверждения неполная." };
  }

  const record = await withDatabase((prisma) =>
    prisma.authToken.findUnique({
      where: { tokenHash: hashToken(token) },
    }),
  );

  if (
    !record ||
    record.purpose !== "verify_email" ||
    record.usedAt ||
    record.expiresAt.getTime() <= Date.now()
  ) {
    return {
      ok: false,
      message: "Ссылка подтверждения недействительна или уже использована.",
    };
  }

  await withDatabase(async (prisma) => {
    await prisma.account.update({
      where: { id: record.accountId },
      data: { emailVerifiedAt: new Date() },
    });
    await prisma.authToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });
  });

  const session = await getSessionAccount();
  if (!session || session.id !== record.accountId) {
    await createSession(record.accountId);
  }

  return {
    ok: true,
    message: "Электронная почта подтверждена.",
    redirectTo: safeReturnPath(next) ?? (await consumeReturnPath("/profile")),
  };
}

export async function resendVerification(): Promise<ActionResult> {
  const session = await getSessionAccount();
  if (!session) {
    return { ok: false, message: "Войдите, чтобы запросить письмо ещё раз." };
  }
  if (session.emailVerified) {
    return { ok: true, message: "Почта уже подтверждена.", redirectTo: "/profile" };
  }

  const mail = await deliverVerification(session.id, session.email);
  if (mail.delivered) {
    return { ok: true, message: "Новое письмо для подтверждения отправлено." };
  }
  if (mail.stored) {
    return {
      ok: true,
      message: mail.storedForDevelopment
        ? "Новое письмо сохранено в локальном почтовом ящике."
        : "Новая ссылка для подтверждения показана на этой странице.",
    };
  }
  return {
    ok: false,
    message: "Сейчас письмо отправить нельзя. Почтовый сервис не подключён.",
  };
}

export async function requestPasswordReset(email: string): Promise<ActionResult> {
  const emailError = validateEmail(email);
  if (emailError) return { ok: false, message: emailError };

  const account = await withDatabase((prisma) =>
    prisma.account.findUnique({
      where: { emailNormalized: normalizeEmail(email) },
    }),
  );

  if (account) {
    const token = await issueToken(account.id, "reset_password", RESET_HOURS);
    const link = await absoluteUrl(`/reset-password?token=${token}`);
    await sendMail({
      to: account.email,
      subject: "Восстановление пароля Larpchess",
      body: `Чтобы задать новый пароль, откройте ссылку:\n${link}\n\nСсылка действует 1 час. Если вы не запрашивали восстановление, проигнорируйте письмо.`,
    });
  }

  return {
    ok: true,
    message:
      "Если аккаунт с такой почтой существует, мы отправили ссылку для восстановления.",
  };
}

export async function resetPassword(input: {
  token: string;
  password: string;
}): Promise<ActionResult> {
  const passwordError = validatePassword(input.password);
  if (passwordError) return { ok: false, message: passwordError };
  if (!input.token) {
    return { ok: false, message: "Ссылка восстановления неполная." };
  }

  const record = await withDatabase((prisma) =>
    prisma.authToken.findUnique({
      where: { tokenHash: hashToken(input.token) },
    }),
  );

  if (
    !record ||
    record.purpose !== "reset_password" ||
    record.usedAt ||
    record.expiresAt.getTime() <= Date.now()
  ) {
    return {
      ok: false,
      message: "Ссылка восстановления недействительна или уже использована.",
    };
  }

  const passwordHash = await hashPassword(input.password);
  await withDatabase(async (prisma) => {
    await prisma.account.update({
      where: { id: record.accountId },
      data: { passwordHash },
    });
    await prisma.authToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });
  });
  await destroyAccountSessions(record.accountId);

  return {
    ok: true,
    message: "Пароль обновлён. Войдите с новым паролем.",
    redirectTo: "/login?reset=1",
  };
}

export async function updateProfile(input: {
  nickname: string;
  bio: string;
  profileVisibility: string;
  showStats: boolean;
  showBio: boolean;
  showRatingHistory: boolean;
  showGameHistory: boolean;
}): Promise<ActionResult> {
  const session = await getSessionAccount();
  if (!session) {
    return { ok: false, message: "Войдите, чтобы изменить профиль." };
  }
  if (!session.emailVerified) {
    return {
      ok: false,
      message: "Подтвердите почту, чтобы изменять профиль.",
      redirectTo: "/verify-email",
    };
  }

  const nicknameError = validateNickname(input.nickname);
  if (nicknameError) return { ok: false, message: nicknameError };
  const bioError = validateBio(input.bio);
  if (bioError) return { ok: false, message: bioError };
  if (input.profileVisibility !== "public" && input.profileVisibility !== "private") {
    return { ok: false, message: "Выберите корректную настройку приватности." };
  }

  const nickname = input.nickname.trim();
  const nicknameNormalized = normalizeNickname(nickname);
  const taken = await withDatabase((prisma) =>
    prisma.account.findUnique({
      where: { nicknameNormalized },
      select: { id: true },
    }),
  );
  if (taken && taken.id !== session.id) {
    return { ok: false, message: "Этот никнейм уже занят." };
  }

  await withDatabase((prisma) =>
    prisma.account.update({
      where: { id: session.id },
      data: {
        nickname,
        nicknameNormalized,
        bio: input.bio.trim(),
        profileVisibility: input.profileVisibility,
        showStats: input.showStats,
        showBio: input.showBio,
        showRatingHistory: input.showRatingHistory,
        showGameHistory: input.showGameHistory,
      },
    }),
  );

  return { ok: true, message: "Профиль сохранён." };
}

const ALLOWED_AVATARS = new Set(["image/jpeg", "image/png", "image/webp"]);

function detectAvatarMime(bytes: Buffer): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export async function updateAvatar(file: File | null): Promise<ActionResult> {
  const session = await getSessionAccount();
  if (!session) {
    return { ok: false, message: "Войдите, чтобы загрузить аватар." };
  }
  if (!session.emailVerified) {
    return {
      ok: false,
      message: "Подтвердите почту, чтобы загрузить аватар.",
      redirectTo: "/verify-email",
    };
  }
  if (!file || file.size === 0) {
    return { ok: false, message: "Выберите изображение." };
  }
  if (file.size > 1_000_000) {
    return { ok: false, message: "Аватар должен быть меньше 1 МБ." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = detectAvatarMime(bytes);
  if (!mime || !ALLOWED_AVATARS.has(mime)) {
    return { ok: false, message: "Подойдут только JPEG, PNG или WebP." };
  }

  await withDatabase((prisma) =>
    prisma.account.update({
      where: { id: session.id },
      data: {
        avatarBytes: bytes,
        avatarMime: mime,
      },
    }),
  );

  return { ok: true, message: "Аватар обновлён." };
}
