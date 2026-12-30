import { randomBytes, randomInt, randomUUID } from "node:crypto";
import type { Color, Square } from "chess.js";
import {
  deadlineFrom,
  isDeadlineExpired,
  parseResponseDays,
  type ResponseDays,
} from "@/lib/matches/deadline";
import {
  createGame,
  getOutcome,
  isFinished,
  tryMove,
  type PromotionPiece,
} from "@/lib/chess/rules";
import { withDatabase } from "@/server/db";
import { recordMatchHistory } from "@/server/history";
import { absoluteUrl, sendMail } from "@/server/mail";
import type { SessionAccount } from "@/server/session";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { MatchView } from "@/lib/matches/types";

export type { MatchView };

const START_FEN = createGame().fen();
const SQUARE = /^[a-h][1-8]$/;

type Db = PrismaClient | Prisma.TransactionClient;

export type MatchActionResult =
  | { ok: true; match: MatchView }
  | { ok: false; status: number; message: string; match?: MatchView };

function inviteToken(): string {
  return randomBytes(18).toString("base64url");
}

function playerColor(
  match: { whiteId: string | null; blackId: string | null },
  accountId: string,
): Color | null {
  if (match.whiteId === accountId) return "w";
  if (match.blackId === accountId) return "b";
  return null;
}

function isParticipant(
  match: {
    creatorId: string;
    opponentId: string | null;
    whiteId: string | null;
    blackId: string | null;
  },
  accountId: string,
) {
  return (
    match.creatorId === accountId ||
    match.opponentId === accountId ||
    match.whiteId === accountId ||
    match.blackId === accountId
  );
}

async function replayMoves(db: Db, matchId: string) {
  const moves = await db.matchMove.findMany({
    where: { matchId },
    orderBy: { ply: "asc" },
  });
  const game = createGame();
  for (const move of moves) {
    const played = game.move(move.san);
    if (!played) {
      throw new Error("Stored match history is invalid");
    }
  }
  return { game, moves };
}

function outcomeText(input: {
  status: string;
  result: string | null;
  endReason: string | null;
  fen: string;
  moves: { san: string }[];
}): string {
  if (input.status === "pending") return "Ожидаем, пока друг примет приглашение";
  if (input.status === "declined") return "Приглашение отклонено";
  if (input.status === "cancelled") return "Приглашение отменено";
  if (input.status === "finished") {
    if (input.endReason === "resign") {
      return input.result === "1-0" ? "Чёрные сдались" : "Белые сдались";
    }
    if (input.endReason === "timeout") {
      return input.result === "1-0"
        ? "Чёрные не успели ответить в срок"
        : "Белые не успели ответить в срок";
    }
    if (input.endReason === "draw_agreed") return "Ничья по соглашению";
    if (input.result === "1/2-1/2") return "Ничья";
    if (input.result === "1-0") return "Победили белые";
    if (input.result === "0-1") return "Победили чёрные";
  }

  const game = createGame();
  for (const move of input.moves) game.move(move.san);
  const outcome = getOutcome(game, START_FEN);
  if (outcome.kind === "check") {
    return outcome.turn === "w" ? "Шах белому королю" : "Шах чёрному королю";
  }
  if (outcome.kind === "threefold") {
    return "Можно потребовать ничью из-за троекратного повторения";
  }
  if (outcome.kind === "fifty") {
    return "Можно потребовать ничью по правилу 50 ходов";
  }
  return game.turn() === "w" ? "Ход белых" : "Ход чёрных";
}

async function toView(
  db: Db,
  matchId: string,
  accountId: string,
): Promise<MatchView> {
  const match = await db.match.findUniqueOrThrow({
    where: { id: matchId },
    include: {
      creator: { select: { id: true, nickname: true } },
      opponent: { select: { id: true, nickname: true } },
      white: { select: { id: true, nickname: true } },
      black: { select: { id: true, nickname: true } },
      moves: { orderBy: { ply: "asc" } },
    },
  });
  const game = createGame();
  for (const move of match.moves) game.move(move.san);
  const color = playerColor(match, accountId);
  const showInvite =
    match.status === "pending" && match.creatorId === accountId;

  return {
    id: match.id,
    status: match.status,
    version: match.version,
    fen: match.fen,
    creatorColor: match.creatorColor,
    responseDays: match.responseDays,
    turnDeadlineAt: match.turnDeadlineAt?.toISOString() ?? null,
    drawOfferedBy: match.drawOfferedBy,
    result: match.result,
    endReason: match.endReason,
    rematchOfferedBy: match.rematchOfferedBy,
    rematchMatchId: match.rematchMatchId,
    invitePath: showInvite ? `/invite/${match.inviteToken}` : null,
    white: match.white,
    black: match.black,
    creator: match.creator,
    opponent: match.opponent,
    moves: match.moves.map((move) => ({
      ply: move.ply,
      san: move.san,
      from: move.fromSquare,
      to: move.toSquare,
      promotion: move.promotion,
    })),
    turn: game.turn(),
    yourColor: color,
    yourTurn: match.status === "active" && color === game.turn(),
    outcomeLabel: outcomeText({
      status: match.status,
      result: match.result,
      endReason: match.endReason,
      fen: match.fen,
      moves: match.moves,
    }),
  };
}

async function notify(
  db: Db,
  input: {
    accountId: string;
    matchId: string;
    kind: string;
    body: string;
    email?: string;
    subject?: string;
  },
) {
  await db.notification.create({
    data: {
      id: randomUUID(),
      accountId: input.accountId,
      matchId: input.matchId,
      kind: input.kind,
      body: input.body,
    },
  });

  if (input.email && input.subject) {
    try {
      const link = await absoluteUrl(`/play/${input.matchId}`);
      await sendMail({
        to: input.email,
        subject: input.subject,
        body: `${input.body}\n\n${link}`,
      });
    } catch {
      // The move is already saved. Mail delivery must not roll it back.
    }
  }
}

async function lockMatch(db: Prisma.TransactionClient, matchId: string) {
  return db.match.findUnique({
    where: { id: matchId },
    include: {
      white: { select: { id: true, email: true, nickname: true } },
      black: { select: { id: true, email: true, nickname: true } },
      creator: { select: { id: true, email: true, nickname: true } },
      opponent: { select: { id: true, email: true, nickname: true } },
    },
  });
}

async function finishMatch(
  db: Prisma.TransactionClient,
  match: {
    id: string;
    whiteId: string | null;
    blackId: string | null;
    responseDays: number | null;
    recordedGameId: string | null;
  },
  result: "1-0" | "0-1" | "1/2-1/2",
  endReason: string,
) {
  if (!match.whiteId || !match.blackId || match.recordedGameId) {
    await db.match.update({
      where: { id: match.id },
      data: {
        status: "finished",
        result,
        endReason,
        drawOfferedBy: null,
        turnDeadlineAt: null,
        finishedAt: new Date(),
        version: { increment: 1 },
      },
    });
    await recordMatchHistory(db, match.id);
    return;
  }

  const gameId = randomUUID();
  const timeControl = match.responseDays
    ? `correspondence:${match.responseDays}d`
    : "correspondence";
  await db.game.create({
    data: {
      id: gameId,
      whiteId: match.whiteId,
      blackId: match.blackId,
      result,
      timeControl,
    },
  });
  await db.match.update({
    where: { id: match.id },
    data: {
      status: "finished",
      result,
      endReason,
      drawOfferedBy: null,
      turnDeadlineAt: null,
      finishedAt: new Date(),
      recordedGameId: gameId,
      version: { increment: 1 },
    },
  });
  await recordMatchHistory(db, match.id);
}

async function expireIfNeeded(db: Prisma.TransactionClient, matchId: string) {
  const match = await lockMatch(db, matchId);
  if (!match || match.status !== "active") return match;
  if (!isDeadlineExpired(match.turnDeadlineAt, new Date())) return match;

  const { game } = await replayMoves(db, match.id);
  const loser = game.turn();
  const result = loser === "w" ? "0-1" : "1-0";
  await finishMatch(db, match, result, "timeout");

  const winner = loser === "w" ? match.black : match.white;
  const timedOut = loser === "w" ? match.white : match.black;
  if (winner && timedOut) {
    await notify(db, {
      accountId: winner.id,
      matchId: match.id,
      kind: "game_over",
      body: `${timedOut.nickname} не сделал ход в установленный срок. Партия завершена.`,
      email: winner.email,
      subject: "Партия завершена по сроку ответа",
    });
    await notify(db, {
      accountId: timedOut.id,
      matchId: match.id,
      kind: "game_over",
      body: "Срок ответа истёк. Партия завершена.",
      email: timedOut.email,
      subject: "Срок ответа в партии истёк",
    });
  }
  return lockMatch(db, matchId);
}

function automaticResult(game: ReturnType<typeof createGame>): {
  result: "1-0" | "0-1" | "1/2-1/2";
  reason: string;
} | null {
  const outcome = getOutcome(game, START_FEN);
  if (!isFinished(outcome)) return null;
  if (outcome.kind === "checkmate") {
    return {
      result: outcome.winner === "w" ? "1-0" : "0-1",
      reason: "checkmate",
    };
  }
  return { result: "1/2-1/2", reason: outcome.kind };
}

export async function createMatch(
  account: SessionAccount,
  input: { color: string; responseDays: unknown },
): Promise<MatchActionResult> {
  if (!account.emailVerified) {
    return { ok: false, status: 403, message: "Сначала подтвердите почту." };
  }
  if (!["white", "black", "random"].includes(input.color)) {
    return { ok: false, status: 400, message: "Выберите цвет фигур." };
  }
  const responseDays = parseResponseDays(input.responseDays);
  if (responseDays === undefined) {
    return { ok: false, status: 400, message: "Выберите срок ответа." };
  }

  const id = randomUUID();
  await withDatabase((prisma) =>
    prisma.match.create({
      data: {
        id,
        inviteToken: inviteToken(),
        creatorId: account.id,
        creatorColor: input.color,
        status: "pending",
        fen: START_FEN,
        responseDays,
      },
    }),
  );

  const match = await withDatabase((prisma) => toView(prisma, id, account.id));
  return { ok: true, match };
}

export async function listMatches(accountId: string) {
  return withDatabase(async (prisma) => {
    const rows = await prisma.match.findMany({
      where: {
        OR: [
          { creatorId: accountId },
          { opponentId: accountId },
          { whiteId: accountId },
          { blackId: accountId },
        ],
      },
      include: {
        creator: { select: { nickname: true } },
        opponent: { select: { nickname: true } },
        white: { select: { id: true, nickname: true } },
        black: { select: { id: true, nickname: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    const now = new Date();
    for (const row of rows) {
      if (
        row.status === "active" &&
        isDeadlineExpired(row.turnDeadlineAt, now)
      ) {
        await prisma.$transaction((tx) => expireIfNeeded(tx, row.id));
      }
    }

    const fresh = await prisma.match.findMany({
      where: {
        OR: [
          { creatorId: accountId },
          { opponentId: accountId },
          { whiteId: accountId },
          { blackId: accountId },
        ],
      },
      include: {
        creator: { select: { id: true, nickname: true } },
        opponent: { select: { id: true, nickname: true } },
        white: { select: { id: true, nickname: true } },
        black: { select: { id: true, nickname: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return fresh.map((match) => {
      const opponentName =
        match.whiteId === accountId
          ? match.black?.nickname
          : match.blackId === accountId
            ? match.white?.nickname
            : match.creatorId === accountId
              ? match.opponent?.nickname
              : match.creator.nickname;
      const sideToMove = match.fen.split(" ")[1];
      const yourTurn =
        match.status === "active" &&
        ((sideToMove === "w" && match.whiteId === accountId) ||
          (sideToMove === "b" && match.blackId === accountId));

      return {
        id: match.id,
        status: match.status,
        opponentName: opponentName ?? "Ожидаем друга",
        yourTurn,
        result: match.result,
        responseDays: match.responseDays,
        turnDeadlineAt: match.turnDeadlineAt?.toISOString() ?? null,
        updatedAt: match.updatedAt.toISOString(),
        invitePath:
          match.status === "pending" && match.creatorId === accountId
            ? `/invite/${match.inviteToken}`
            : null,
      };
    });
  });
}

export async function getMatchForAccount(
  accountId: string,
  matchId: string,
): Promise<MatchActionResult> {
  return withDatabase(async (prisma) => {
    const result = await prisma.$transaction(async (tx) => {
      const match = await expireIfNeeded(tx, matchId);
      if (!match || !isParticipant(match, accountId)) {
        return null;
      }
      await tx.notification.updateMany({
        where: { accountId, matchId, readAt: null },
        data: { readAt: new Date() },
      });
      return toView(tx, matchId, accountId);
    });

    if (!result) {
      return { ok: false, status: 404, message: "Партия не найдена." };
    }
    return { ok: true, match: result };
  });
}

export async function getInvitePreview(token: string) {
  return withDatabase(async (prisma) => {
    const match = await prisma.match.findUnique({
      where: { inviteToken: token },
      include: {
        creator: { select: { id: true, nickname: true } },
      },
    });
    if (!match) return null;
    return {
      id: match.id,
      status: match.status,
      creatorId: match.creator.id,
      creatorNickname: match.creator.nickname,
      creatorColor: match.creatorColor,
      responseDays: match.responseDays,
    };
  });
}

export async function acceptInvite(
  account: SessionAccount,
  token: string,
): Promise<MatchActionResult> {
  if (!account.emailVerified) {
    return { ok: false, status: 403, message: "Сначала подтвердите почту." };
  }

  return withDatabase(async (prisma) => {
    const accepted = await prisma.$transaction(async (tx) => {
      const found = await tx.match.findUnique({ where: { inviteToken: token } });
      if (!found) return { error: "Приглашение не найдено.", status: 404 };
      const match = await tx.match.findUniqueOrThrow({
        where: { id: found.id },
        include: { creator: { select: { id: true, email: true, nickname: true } } },
      });

      if (match.creatorId === account.id) {
        return { error: "Нельзя принять собственное приглашение.", status: 400 };
      }
      if (match.status === "active" && match.opponentId === account.id) {
        return { matchId: match.id };
      }
      if (match.status !== "pending") {
        return { error: "Это приглашение уже недоступно.", status: 409 };
      }

      const creatorWhite =
        match.creatorColor === "white" ||
        (match.creatorColor === "random" && randomInt(2) === 0);
      const whiteId = creatorWhite ? match.creatorId : account.id;
      const blackId = creatorWhite ? account.id : match.creatorId;
      const now = new Date();
      const [whiteAccount, blackAccount] = await Promise.all([
        tx.account.findUniqueOrThrow({ where: { id: whiteId }, select: { rating: true } }),
        tx.account.findUniqueOrThrow({ where: { id: blackId }, select: { rating: true } }),
      ]);
      const claimed = await tx.match.updateMany({
        where: { id: match.id, status: "pending", opponentId: null },
        data: {
          opponentId: account.id,
          whiteId,
          blackId,
          whiteRatingStart: whiteAccount.rating,
          blackRatingStart: blackAccount.rating,
          status: "active",
          startedAt: now,
          lastMoveAt: now,
          turnDeadlineAt: deadlineFrom(now, match.responseDays),
          version: { increment: 1 },
        },
      });
      if (claimed.count !== 1) {
        return { error: "Это приглашение уже недоступно.", status: 409 };
      }

      const opponent = await tx.account.findUniqueOrThrow({
        where: { id: account.id },
        select: { nickname: true },
      });
      const whiteAccountId = whiteId;
      const white = await tx.account.findUniqueOrThrow({
        where: { id: whiteAccountId },
        select: { id: true, email: true, nickname: true },
      });

      await notify(tx, {
        accountId: match.creatorId,
        matchId: match.id,
        kind: "invite_accepted",
        body: `${opponent.nickname} принял приглашение. Партия началась.`,
        email: match.creator.email,
        subject: "Друг принял приглашение в партию",
      });
      await notify(tx, {
        accountId: white.id,
        matchId: match.id,
        kind: "your_turn",
        body: "Партия началась. Ваш ход белыми.",
        email: white.email,
        subject: "Ваш ход в партии Larpchess",
      });

      return { matchId: match.id };
    });

    if ("error" in accepted && accepted.error) {
      return { ok: false, status: accepted.status ?? 400, message: accepted.error };
    }
    const match = await toView(prisma, accepted.matchId!, account.id);
    return { ok: true, match };
  });
}

export async function declineInvite(
  account: SessionAccount,
  token: string,
): Promise<MatchActionResult> {
  return withDatabase(async (prisma) => {
    const declined = await prisma.$transaction(async (tx) => {
      const found = await tx.match.findUnique({
        where: { inviteToken: token },
        include: { creator: { select: { id: true, email: true, nickname: true } } },
      });
      if (!found) return { error: "Приглашение не найдено.", status: 404 };
      const match = await tx.match.findUniqueOrThrow({ where: { id: found.id } });
      if (match.status !== "pending") {
        return { error: "Это приглашение уже недоступно.", status: 409 };
      }
      if (match.creatorId === account.id) {
        return { error: "Создатель может отменить приглашение.", status: 400 };
      }

      await tx.match.update({
        where: { id: match.id },
        data: {
          opponentId: account.id,
          status: "declined",
          version: { increment: 1 },
        },
      });
      const guest = await tx.account.findUniqueOrThrow({
        where: { id: account.id },
        select: { nickname: true },
      });
      await notify(tx, {
        accountId: found.creator.id,
        matchId: match.id,
        kind: "invite_declined",
        body: `${guest.nickname} отказался от партии.`,
        email: found.creator.email,
        subject: "Приглашение в партию отклонено",
      });
      return { matchId: match.id };
    });

    if ("error" in declined && declined.error) {
      return { ok: false, status: declined.status ?? 400, message: declined.error };
    }
    return {
      ok: true,
      match: await toView(prisma, declined.matchId!, account.id),
    };
  });
}

export async function cancelInvite(
  account: SessionAccount,
  matchId: string,
): Promise<MatchActionResult> {
  return withDatabase(async (prisma) => {
    const cancelled = await prisma.$transaction(async (tx) => {
      const match = await lockMatch(tx, matchId);
      if (!match || match.creatorId !== account.id) {
        return { error: "Партия не найдена.", status: 404 };
      }
      if (match.status !== "pending") {
        return { error: "Отменить можно только приглашение без соперника.", status: 409 };
      }
      await tx.match.update({
        where: { id: match.id },
        data: { status: "cancelled", version: { increment: 1 } },
      });
      return { matchId: match.id };
    });
    if ("error" in cancelled && cancelled.error) {
      return { ok: false, status: cancelled.status ?? 400, message: cancelled.error };
    }
    return { ok: true, match: await toView(prisma, matchId, account.id) };
  });
}

export async function playMatchMove(
  account: SessionAccount,
  matchId: string,
  input: {
    from: string;
    to: string;
    promotion?: string;
    expectedVersion: number;
    clientMoveId: string;
  },
): Promise<MatchActionResult> {
  if (!SQUARE.test(input.from) || !SQUARE.test(input.to)) {
    return { ok: false, status: 400, message: "Некорректный ход." };
  }
  if (
    input.promotion &&
    !["q", "r", "b", "n"].includes(input.promotion)
  ) {
    return { ok: false, status: 400, message: "Некорректное превращение." };
  }
  if (!input.clientMoveId || input.clientMoveId.length > 80) {
    return { ok: false, status: 400, message: "Некорректный идентификатор хода." };
  }

  return withDatabase(async (prisma) => {
    const outcome = await prisma.$transaction(async (tx) => {
      const match = await expireIfNeeded(tx, matchId);
      if (!match || !isParticipant(match, account.id)) {
        return { error: "Партия не найдена.", status: 404 };
      }

      const duplicate = await tx.matchMove.findUnique({
        where: {
          matchId_clientMoveId: {
            matchId,
            clientMoveId: input.clientMoveId,
          },
        },
      });
      if (duplicate) {
        return { matchId };
      }

      if (match.status !== "active") {
        return {
          error: "Партия уже завершена.",
          status: 409,
          matchId,
        };
      }

      const color = playerColor(match, account.id);
      const { game } = await replayMoves(tx, match.id);
      if (!color || color !== game.turn()) {
        return { error: "Сейчас ход соперника.", status: 409, matchId };
      }
      if (match.version !== input.expectedVersion) {
        return {
          error: "Позиция уже изменилась. Доска обновлена.",
          status: 409,
          matchId,
        };
      }

      const reserved = await tx.match.updateMany({
        where: {
          id: match.id,
          version: input.expectedVersion,
          status: "active",
        },
        data: { version: { increment: 1 } },
      });
      if (reserved.count !== 1) {
        return {
          error: "Позиция уже изменилась. Доска обновлена.",
          status: 409,
          matchId,
        };
      }

      const played = tryMove(
        game,
        input.from as Square,
        input.to as Square,
        input.promotion as PromotionPiece | undefined,
        START_FEN,
      );
      if (!played.ok) {
        return {
          error:
            played.reason === "promotion-required"
              ? "Выберите фигуру для превращения."
              : "Этот ход недопустим по правилам шахмат.",
          status: 400,
          matchId,
        };
      }

      const now = new Date();
      await tx.matchMove.create({
        data: {
          id: randomUUID(),
          matchId,
          ply: game.history().length,
          clientMoveId: input.clientMoveId,
          san: played.san,
          fromSquare: input.from,
          toSquare: input.to,
          promotion: input.promotion ?? null,
          fenAfter: game.fen(),
          playedBy: account.id,
        },
      });

      const ending = automaticResult(game);
      if (ending) {
        await tx.match.update({
          where: { id: match.id },
          data: {
            fen: game.fen(),
            lastMoveAt: now,
            drawOfferedBy: null,
          },
        });
        await finishMatch(tx, match, ending.result, ending.reason);
        const white = match.white;
        const black = match.black;
        if (white && black) {
          const text =
            ending.result === "1/2-1/2"
              ? "Партия завершилась ничьей."
              : ending.result === "1-0"
                ? "Партия завершена. Победили белые."
                : "Партия завершена. Победили чёрные.";
          await notify(tx, {
            accountId: white.id,
            matchId,
            kind: "game_over",
            body: text,
            email: white.email,
            subject: "Партия Larpchess завершена",
          });
          await notify(tx, {
            accountId: black.id,
            matchId,
            kind: "game_over",
            body: text,
            email: black.email,
            subject: "Партия Larpchess завершена",
          });
        }
        return { matchId };
      }

      await tx.match.update({
        where: { id: match.id },
        data: {
          fen: game.fen(),
          lastMoveAt: now,
          drawOfferedBy: null,
          turnDeadlineAt: deadlineFrom(now, match.responseDays),
        },
      });

      const next = game.turn() === "w" ? match.white : match.black;
      if (next) {
        await notify(tx, {
          accountId: next.id,
          matchId,
          kind: "your_turn",
          body: `${account.nickname} сделал ход. Теперь ваша очередь.`,
          email: next.email,
          subject: "Ваш ход в партии Larpchess",
        });
      }
      return { matchId };
    });

    const view = outcome.matchId
      ? await toView(prisma, matchId, account.id)
      : undefined;
    if ("error" in outcome && outcome.error) {
      return {
        ok: false,
        status: outcome.status ?? 400,
        message: outcome.error,
        match: view,
      };
    }
    return { ok: true, match: view! };
  });
}

async function requireActiveParticipant(
  tx: Prisma.TransactionClient,
  accountId: string,
  matchId: string,
) {
  const match = await expireIfNeeded(tx, matchId);
  if (!match || !isParticipant(match, accountId) || !playerColor(match, accountId)) {
    return { error: "Партия не найдена.", status: 404 as const };
  }
  if (match.status !== "active") {
    return { error: "Партия уже завершена.", status: 409 as const, match };
  }
  return { match };
}

export async function resignMatch(
  account: SessionAccount,
  matchId: string,
): Promise<MatchActionResult> {
  return withDatabase(async (prisma) => {
    const outcome = await prisma.$transaction(async (tx) => {
      const access = await requireActiveParticipant(tx, account.id, matchId);
      if ("error" in access) return access;
      const color = playerColor(access.match, account.id);
      const result = color === "w" ? "0-1" : "1-0";
      await finishMatch(tx, access.match, result, "resign");
      const opponent =
        color === "w" ? access.match.black : access.match.white;
      if (opponent) {
        await notify(tx, {
          accountId: opponent.id,
          matchId,
          kind: "game_over",
          body: `${account.nickname} сдался. Вы победили.`,
          email: opponent.email,
          subject: "Соперник сдался",
        });
      }
      return { matchId };
    });
    if ("error" in outcome && outcome.error) {
      return {
        ok: false,
        status: outcome.status ?? 400,
        message: outcome.error,
        match: await toView(prisma, matchId, account.id).catch(() => undefined),
      };
    }
    return { ok: true, match: await toView(prisma, matchId, account.id) };
  });
}

export async function offerDraw(
  account: SessionAccount,
  matchId: string,
  action: "offer" | "accept" | "decline",
): Promise<MatchActionResult> {
  return withDatabase(async (prisma) => {
    const outcome = await prisma.$transaction(async (tx) => {
      const access = await requireActiveParticipant(tx, account.id, matchId);
      if ("error" in access) return access;
      const match = access.match;

      if (action === "offer") {
        if (match.drawOfferedBy === account.id) {
          return { matchId };
        }
        if (match.drawOfferedBy) {
          return { error: "Соперник уже предложил ничью.", status: 409 as const };
        }
        await tx.match.update({
          where: { id: match.id },
          data: { drawOfferedBy: account.id, version: { increment: 1 } },
        });
        const opponent =
          match.whiteId === account.id ? match.black : match.white;
        if (opponent) {
          await notify(tx, {
            accountId: opponent.id,
            matchId,
            kind: "draw_offered",
            body: `${account.nickname} предлагает ничью.`,
            email: opponent.email,
            subject: "Предложение ничьей",
          });
        }
        return { matchId };
      }

      if (!match.drawOfferedBy || match.drawOfferedBy === account.id) {
        return { error: "Нет предложения ничьей от соперника.", status: 409 as const };
      }

      if (action === "decline") {
        await tx.match.update({
          where: { id: match.id },
          data: { drawOfferedBy: null, version: { increment: 1 } },
        });
        return { matchId };
      }

      await finishMatch(tx, match, "1/2-1/2", "draw_agreed");
      const opponent = match.whiteId === account.id ? match.black : match.white;
      if (opponent) {
        await notify(tx, {
          accountId: opponent.id,
          matchId,
          kind: "game_over",
          body: "Ничья принята.",
          email: opponent.email,
          subject: "Партия завершилась ничьей",
        });
      }
      return { matchId };
    });

    if ("error" in outcome && outcome.error) {
      return {
        ok: false,
        status: outcome.status ?? 400,
        message: outcome.error,
        match: await toView(prisma, matchId, account.id).catch(() => undefined),
      };
    }
    return { ok: true, match: await toView(prisma, matchId, account.id) };
  });
}

export async function claimDraw(
  account: SessionAccount,
  matchId: string,
): Promise<MatchActionResult> {
  return withDatabase(async (prisma) => {
    const outcome = await prisma.$transaction(async (tx) => {
      const access = await requireActiveParticipant(tx, account.id, matchId);
      if ("error" in access) return access;
      const { game } = await replayMoves(tx, matchId);
      const color = playerColor(access.match, account.id);
      if (color !== game.turn()) {
        return { error: "Потребовать ничью может игрок, чей сейчас ход.", status: 409 as const };
      }
      const current = getOutcome(game, START_FEN);
      if (current.kind !== "threefold" && current.kind !== "fifty") {
        return { error: "Сейчас нельзя потребовать ничью.", status: 409 as const };
      }
      await finishMatch(
        tx,
        access.match,
        "1/2-1/2",
        current.kind === "threefold" ? "threefold" : "fifty",
      );
      return { matchId };
    });
    if ("error" in outcome && outcome.error) {
      return {
        ok: false,
        status: outcome.status ?? 400,
        message: outcome.error,
        match: await toView(prisma, matchId, account.id).catch(() => undefined),
      };
    }
    return { ok: true, match: await toView(prisma, matchId, account.id) };
  });
}

export async function rematchAction(
  account: SessionAccount,
  matchId: string,
  action: "offer" | "accept" | "decline",
): Promise<MatchActionResult> {
  return withDatabase(async (prisma) => {
    const outcome = await prisma.$transaction(async (tx) => {
      const match = await lockMatch(tx, matchId);
      if (!match || !isParticipant(match, account.id) || match.status !== "finished") {
        return { error: "Реванш доступен после завершения партии.", status: 409 as const };
      }
      if (!match.whiteId || !match.blackId || !match.opponentId) {
        return { error: "Реванш недоступен.", status: 409 as const };
      }
      if (match.rematchMatchId) {
        return { matchId: match.rematchMatchId };
      }

      if (action === "offer") {
        if (match.rematchOfferedBy && match.rematchOfferedBy !== account.id) {
          return { error: "Соперник уже предложил реванш.", status: 409 as const };
        }
        await tx.match.update({
          where: { id: match.id },
          data: { rematchOfferedBy: account.id, version: { increment: 1 } },
        });
        const opponent = match.whiteId === account.id ? match.black : match.white;
        if (opponent) {
          await notify(tx, {
            accountId: opponent.id,
            matchId,
            kind: "rematch_offered",
            body: `${account.nickname} предлагает реванш.`,
            email: opponent.email,
            subject: "Предложение реванша",
          });
        }
        return { matchId };
      }

      if (!match.rematchOfferedBy || match.rematchOfferedBy === account.id) {
        return { error: "Нет предложения реванша от соперника.", status: 409 as const };
      }

      if (action === "decline") {
        await tx.match.update({
          where: { id: match.id },
          data: { rematchOfferedBy: null, version: { increment: 1 } },
        });
        return { matchId };
      }

      const nextId = randomUUID();
      const now = new Date();
      const rematchWhiteId = match.blackId;
      const rematchBlackId = match.whiteId;
      const [rematchWhite, rematchBlack] = await Promise.all([
        rematchWhiteId
          ? tx.account.findUnique({ where: { id: rematchWhiteId }, select: { rating: true } })
          : null,
        rematchBlackId
          ? tx.account.findUnique({ where: { id: rematchBlackId }, select: { rating: true } })
          : null,
      ]);
      await tx.match.create({
        data: {
          id: nextId,
          inviteToken: inviteToken(),
          creatorId: account.id,
          opponentId: match.rematchOfferedBy,
          creatorColor: match.whiteId === account.id ? "black" : "white",
          whiteId: rematchWhiteId,
          blackId: rematchBlackId,
          whiteRatingStart: rematchWhite?.rating ?? null,
          blackRatingStart: rematchBlack?.rating ?? null,
          status: "active",
          fen: START_FEN,
          responseDays: match.responseDays,
          startedAt: now,
          lastMoveAt: now,
          turnDeadlineAt: deadlineFrom(now, match.responseDays),
          rematchOf: match.id,
        },
      });
      await tx.match.update({
        where: { id: match.id },
        data: {
          rematchMatchId: nextId,
          rematchOfferedBy: null,
          version: { increment: 1 },
        },
      });

      const whiteId = match.blackId;
      const white = whiteId === match.white?.id ? match.white : match.black;
      if (white) {
        await notify(tx, {
          accountId: white.id,
          matchId: nextId,
          kind: "your_turn",
          body: "Реванш начался. Ваш ход белыми.",
          email: white.email,
          subject: "Реванш начался",
        });
      }
      return { matchId: nextId };
    });

    if ("error" in outcome && outcome.error) {
      return { ok: false, status: outcome.status ?? 400, message: outcome.error };
    }
    return {
      ok: true,
      match: await toView(prisma, outcome.matchId!, account.id),
    };
  });
}

export async function listNotifications(accountId: string) {
  return withDatabase((prisma) =>
    prisma.notification.findMany({
      where: { accountId },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  );
}

export async function countUnreadNotifications(accountId: string) {
  return withDatabase((prisma) =>
    prisma.notification.count({
      where: { accountId, readAt: null },
    }),
  );
}

export type { ResponseDays };
