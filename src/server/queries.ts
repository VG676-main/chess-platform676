import { achievementCatalog } from "@/lib/achievements";
import { withDatabase } from "@/server/db";
import { getSessionAccount } from "@/server/session";

export type RecentResult = {
  id: string;
  opponentNickname: string;
  outcome: "win" | "loss" | "draw";
  playedAt: string;
};

export type RatingChartPoint = {
  rating: number;
  recordedAt: string;
};

export type ProfileView = {
  id: string;
  nickname: string;
  bio: string | null;
  createdAt: string;
  rating: number | null;
  maxRating: number | null;
  wins: number | null;
  losses: number | null;
  draws: number | null;
  gamesPlayed: number | null;
  winRate: string | null;
  recentResults: RecentResult[] | null;
  achievements: { id: string; title: string; description: string; earnedAt: string }[] | null;
  ratingHistory: RatingChartPoint[] | null;
  hasAvatar: boolean;
  isOwner: boolean;
  isPrivate: boolean;
  statsHidden: boolean;
  bioHidden: boolean;
  ratingHistoryHidden: boolean;
};

function outcomeFor(
  accountId: string,
  whiteId: string,
  result: string,
): RecentResult["outcome"] {
  if (result === "1/2-1/2") return "draw";
  const wonAsWhite = whiteId === accountId && result === "1-0";
  const wonAsBlack = whiteId !== accountId && result === "0-1";
  return wonAsWhite || wonAsBlack ? "win" : "loss";
}

export async function getPlatformSnapshot(): Promise<{ accountCount: number }> {
  return withDatabase(async (prisma) => ({
    accountCount: await prisma.account.count(),
  }));
}

export async function getProfileByNickname(
  nickname: string,
): Promise<ProfileView | null> {
  const session = await getSessionAccount();
  const normalized = nickname.trim().toLowerCase();

  return withDatabase(async (prisma) => {
    const account = await prisma.account.findUnique({
      where: { nicknameNormalized: normalized },
      include: {
        whiteGames: { include: { black: true }, orderBy: { playedAt: "desc" } },
        blackGames: { include: { white: true }, orderBy: { playedAt: "desc" } },
        ratingHistory: { orderBy: { recordedAt: "asc" } },
        achievements: true,
      },
    });

    if (!account) {
      return null;
    }

    const isOwner = session?.id === account.id;
    const isPrivate = account.profileVisibility === "private" && !isOwner;

    if (isPrivate) {
      return {
        id: account.id,
        nickname: account.nickname,
        bio: null,
        createdAt: account.createdAt.toISOString(),
        rating: null,
        maxRating: null,
        wins: null,
        losses: null,
        draws: null,
        gamesPlayed: null,
        winRate: null,
        recentResults: null,
        achievements: null,
        ratingHistory: null,
        hasAvatar: false,
        isOwner,
        isPrivate: true,
        statsHidden: true,
        bioHidden: true,
        ratingHistoryHidden: true,
      };
    }

    const games = [
      ...account.whiteGames.map((game) => ({
        id: game.id,
        opponentNickname: game.black.nickname,
        outcome: outcomeFor(account.id, game.whiteId, game.result),
        playedAt: game.playedAt.toISOString(),
      })),
      ...account.blackGames.map((game) => ({
        id: game.id,
        opponentNickname: game.white.nickname,
        outcome: outcomeFor(account.id, game.whiteId, game.result),
        playedAt: game.playedAt.toISOString(),
      })),
    ].sort((a, b) => b.playedAt.localeCompare(a.playedAt));

    const wins = games.filter((game) => game.outcome === "win").length;
    const losses = games.filter((game) => game.outcome === "loss").length;
    const draws = games.filter((game) => game.outcome === "draw").length;
    const gamesPlayed = games.length;
    const hideStats = !isOwner && !account.showStats;
    const hideBio = !isOwner && !account.showBio;
    const hideHistory = !isOwner && !account.showRatingHistory;

    const earned = new Map(
      account.achievements.map((item) => [item.achievementId, item.earnedAt]),
    );

    return {
      id: account.id,
      nickname: account.nickname,
      bio: hideBio ? null : account.bio,
      createdAt: account.createdAt.toISOString(),
      rating: hideStats ? null : account.rating,
      maxRating: hideStats ? null : account.maxRating,
      wins: hideStats ? null : wins,
      losses: hideStats ? null : losses,
      draws: hideStats ? null : draws,
      gamesPlayed: hideStats ? null : gamesPlayed,
      winRate: hideStats
        ? null
        : gamesPlayed === 0
          ? "—"
          : `${Math.round((wins / gamesPlayed) * 100)}%`,
      recentResults: hideStats ? null : games.slice(0, 8),
      achievements: hideStats
        ? null
        : achievementCatalog
            .filter((item) => earned.has(item.id))
            .map((item) => ({
              id: item.id,
              title: item.title,
              description: item.description,
              earnedAt: earned.get(item.id)!.toISOString(),
            })),
      ratingHistory: hideHistory
        ? null
        : account.ratingHistory.map((point) => ({
            rating: point.rating,
            recordedAt: point.recordedAt.toISOString(),
          })),
      hasAvatar: Boolean(account.avatarMime),
      isOwner,
      isPrivate: false,
      statsHidden: hideStats,
      bioHidden: hideBio,
      ratingHistoryHidden: hideHistory,
    };
  });
}

export async function getOwnSettings() {
  const session = await getSessionAccount();
  if (!session) return null;

  return withDatabase(async (prisma) => {
    const account = await prisma.account.findUnique({
      where: { id: session.id },
      select: {
        id: true,
        email: true,
        nickname: true,
        bio: true,
        profileVisibility: true,
        showStats: true,
        showBio: true,
        showRatingHistory: true,
        showGameHistory: true,
        avatarMime: true,
        emailVerifiedAt: true,
      },
    });
    return account;
  });
}

export async function getAvatar(accountId: string) {
  const session = await getSessionAccount();
  return withDatabase(async (prisma) => {
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      select: {
        id: true,
        avatarBytes: true,
        avatarMime: true,
        profileVisibility: true,
      },
    });
    if (!account?.avatarBytes || !account.avatarMime) {
      return null;
    }
    if (account.profileVisibility === "private" && session?.id !== account.id) {
      return null;
    }
    return {
      bytes: account.avatarBytes,
      mime: account.avatarMime,
    };
  });
}
