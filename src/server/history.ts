import { randomUUID } from "node:crypto";
import { buildPgn, outcomeForColor, START_FEN } from "@/lib/chess/pgn";
import { filterHistory, historyVisible, parseHistoryFilter, type HistoryFilter } from "@/lib/history/filter";
import { withDatabase } from "@/server/db";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";

type Db = PrismaClient | Prisma.TransactionClient;

export type HistorySummary = {
  id: string;
  source: "bot" | "match";
  opponentName: string;
  outcome: "win" | "loss" | "draw";
  result: string;
  playerColor: "w" | "b";
  whiteName: string;
  blackName: string;
  whiteAvatar: string | null;
  blackAvatar: string | null;
  whiteRating: number | null;
  blackRating: number | null;
  startedAt: string;
  finishedAt: string;
  moveCount: number;
};

export type HistoryDetail = HistorySummary & {
  endReason: string | null;
  startFen: string;
  finalFen: string;
  moves: string[];
  pgn: string;
  ownerNickname: string;
};

function avatarForAccount(account: { id: string; avatarMime: string | null }) {
  return account.avatarMime ? `/avatars/${account.id}` : null;
}

async function saveHistory(
  db: Db,
  row: {
    accountId: string;
    source: "bot" | "match";
    sourceId: string;
    whiteName: string;
    blackName: string;
    whiteAvatar: string | null;
    blackAvatar: string | null;
    whiteRating: number | null;
    blackRating: number | null;
    playerColor: "w" | "b";
    opponentName: string;
    startedAt: Date;
    finishedAt: Date;
    result: string;
    endReason: string | null;
    startFen: string;
    finalFen: string;
    moves: string[];
  },
) {
  const outcome = outcomeForColor(row.playerColor, row.result);
  const pgn = buildPgn({
    whiteName: row.whiteName,
    blackName: row.blackName,
    result: row.result,
    startedAt: row.startedAt,
    startFen: row.startFen,
    moves: row.moves,
  });
  await db.gameHistory.upsert({
    where: {
      accountId_source_sourceId: {
        accountId: row.accountId,
        source: row.source,
        sourceId: row.sourceId,
      },
    },
    create: {
      id: randomUUID(),
      accountId: row.accountId,
      source: row.source,
      sourceId: row.sourceId,
      whiteName: row.whiteName,
      blackName: row.blackName,
      whiteAvatar: row.whiteAvatar,
      blackAvatar: row.blackAvatar,
      whiteRating: row.whiteRating,
      blackRating: row.blackRating,
      playerColor: row.playerColor,
      opponentName: row.opponentName,
      startedAt: row.startedAt,
      finishedAt: row.finishedAt,
      result: row.result,
      outcome,
      endReason: row.endReason,
      moveCount: row.moves.length,
      startFen: row.startFen,
      finalFen: row.finalFen,
      movesJson: JSON.stringify(row.moves),
      pgn,
    },
    update: {},
  });
}

export async function recordBotGameHistory(db: Db, gameId: string) {
  const game = await db.botGame.findUnique({
    where: { id: gameId },
    include: { account: true, moves: { orderBy: { ply: "asc" } } },
  });
  if (!game || game.status !== "finished" || !game.result || !game.finishedAt) return;

  const playerColor = game.playerColor === "b" ? "b" : "w";
  const playerAvatar = avatarForAccount(game.account);
  const botAvatar = `/bots/${game.characterId}.svg`;
  const playerRating = game.playerRatingStart ?? game.account.rating;
  const white = playerColor === "w";

  await saveHistory(db, {
    accountId: game.accountId,
    source: "bot",
    sourceId: game.id,
    whiteName: white ? game.account.nickname : game.botName,
    blackName: white ? game.botName : game.account.nickname,
    whiteAvatar: white ? playerAvatar : botAvatar,
    blackAvatar: white ? botAvatar : playerAvatar,
    whiteRating: white ? playerRating : game.botElo,
    blackRating: white ? game.botElo : playerRating,
    playerColor,
    opponentName: game.botName,
    startedAt: game.createdAt,
    finishedAt: game.finishedAt,
    result: game.result,
    endReason: game.endReason,
    startFen: game.startFen || START_FEN,
    finalFen: game.fen,
    moves: game.moves.map((move) => move.san),
  });
  await awardFinishedGameAchievements(db, game.accountId);
}

export async function recordMatchHistory(db: Db, matchId: string) {
  const match = await db.match.findUnique({
    where: { id: matchId },
    include: {
      white: true,
      black: true,
      moves: { orderBy: { ply: "asc" } },
    },
  });
  if (!match || match.status !== "finished" || !match.result || !match.white || !match.black) return;

  const startedAt = match.startedAt ?? match.createdAt;
  const finishedAt = match.finishedAt ?? new Date();
  const moves = match.moves.map((move) => move.san);
  const shared = {
    source: "match" as const,
    sourceId: match.id,
    whiteName: match.white.nickname,
    blackName: match.black.nickname,
    whiteAvatar: avatarForAccount(match.white),
    blackAvatar: avatarForAccount(match.black),
    whiteRating: match.whiteRatingStart ?? match.white.rating,
    blackRating: match.blackRatingStart ?? match.black.rating,
    startedAt,
    finishedAt,
    result: match.result,
    endReason: match.endReason,
    startFen: START_FEN,
    finalFen: match.fen,
    moves,
  };

  await saveHistory(db, {
    ...shared,
    accountId: match.white.id,
    playerColor: "w",
    opponentName: match.black.nickname,
  });
  await saveHistory(db, {
    ...shared,
    accountId: match.black.id,
    playerColor: "b",
    opponentName: match.white.nickname,
  });
  await awardFinishedGameAchievements(db, match.white.id);
  await awardFinishedGameAchievements(db, match.black.id);
}

async function awardFinishedGameAchievements(db: Db, accountId: string) {
  const games = await db.gameHistory.findMany({
    where: { accountId },
    select: { outcome: true },
  });
  const awards: string[] = [];
  if (games.length >= 1) awards.push("first-game");
  if (games.some((game) => game.outcome === "win")) awards.push("first-win");
  if (games.length >= 10) awards.push("ten-games");
  for (const achievementId of awards) {
    await db.accountAchievement.upsert({
      where: { accountId_achievementId: { accountId, achievementId } },
      create: { accountId, achievementId },
      update: {},
    });
  }
}

export async function backfillAccountHistory(accountId: string) {
  await withDatabase(async (prisma) => {
    const [botGames, matches] = await Promise.all([
      prisma.botGame.findMany({
        where: { accountId, status: "finished" },
        select: { id: true },
      }),
      prisma.match.findMany({
        where: {
          status: "finished",
          OR: [{ whiteId: accountId }, { blackId: accountId }],
        },
        select: { id: true },
      }),
    ]);
    for (const game of botGames) await recordBotGameHistory(prisma, game.id);
    for (const match of matches) await recordMatchHistory(prisma, match.id);
    await awardFinishedGameAchievements(prisma, accountId);
  });
}

function summaryOf(row: {
  id: string;
  source: string;
  opponentName: string;
  outcome: string;
  result: string;
  playerColor: string;
  whiteName: string;
  blackName: string;
  whiteAvatar: string | null;
  blackAvatar: string | null;
  whiteRating: number | null;
  blackRating: number | null;
  startedAt: Date;
  finishedAt: Date;
  moveCount: number;
}): HistorySummary {
  return {
    id: row.id,
    source: row.source === "match" ? "match" : "bot",
    opponentName: row.opponentName,
    outcome: row.outcome === "loss" || row.outcome === "draw" ? row.outcome : "win",
    result: row.result,
    playerColor: row.playerColor === "b" ? "b" : "w",
    whiteName: row.whiteName,
    blackName: row.blackName,
    whiteAvatar: row.whiteAvatar,
    blackAvatar: row.blackAvatar,
    whiteRating: row.whiteRating,
    blackRating: row.blackRating,
    startedAt: row.startedAt.toISOString(),
    finishedAt: row.finishedAt.toISOString(),
    moveCount: row.moveCount,
  };
}

export async function listAccountHistory(
  accountId: string,
  viewerId: string | null,
  filter: HistoryFilter = {},
) {
  await backfillAccountHistory(accountId);
  return withDatabase(async (prisma) => {
    const account = await prisma.account.findUnique({ where: { id: accountId } });
    if (!account) return { ok: false as const, status: 404, message: "Игрок не найден." };
    const visible = historyVisible({
      isOwner: viewerId === account.id,
      profileVisibility: account.profileVisibility,
      showGameHistory: account.showGameHistory,
    });
    if (!visible) {
      return { ok: false as const, status: 403, message: "Игрок скрыл историю партий." };
    }
    const rows = await prisma.gameHistory.findMany({
      where: { accountId },
      orderBy: { finishedAt: "desc" },
    });
    const games = filterHistory(rows.map(summaryOf), parseHistoryFilter(filter));
    return {
      ok: true as const,
      nickname: account.nickname,
      isOwner: viewerId === account.id,
      games,
      total: rows.length,
    };
  });
}

export async function getHistoryGame(historyId: string, viewerId: string | null) {
  return withDatabase(async (prisma) => {
    const row = await prisma.gameHistory.findUnique({
      where: { id: historyId },
      include: { account: true },
    });
    if (!row) return { ok: false as const, status: 404, message: "Партия не найдена." };
    const visible = historyVisible({
      isOwner: viewerId === row.accountId,
      profileVisibility: row.account.profileVisibility,
      showGameHistory: row.account.showGameHistory,
    });
    if (!visible) return { ok: false as const, status: 403, message: "Игрок скрыл историю партий." };
    const moves = JSON.parse(row.movesJson) as string[];
    const detail: HistoryDetail = {
      ...summaryOf(row),
      endReason: row.endReason,
      startFen: row.startFen,
      finalFen: row.finalFen,
      moves,
      pgn: row.pgn,
      ownerNickname: row.account.nickname,
    };
    return { ok: true as const, game: detail };
  });
}
