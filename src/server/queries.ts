import { withDatabase } from "@/server/db";

export type PlatformSnapshot = {
  playerCount: number;
  gameCount: number;
  featuredHandle: string;
};

export type ProfileGame = {
  id: string;
  opponent: string;
  color: "white" | "black";
  result: string;
  timeControl: string;
  playedAt: string;
};

export type ProfileSnapshot = {
  handle: string;
  displayName: string;
  title: string | null;
  rating: number;
  country: string | null;
  bio: string | null;
  games: ProfileGame[];
};

export async function getPlatformSnapshot(): Promise<PlatformSnapshot> {
  return withDatabase(async (prisma) => {
    const [playerCount, gameCount, featured] = await Promise.all([
      prisma.player.count(),
      prisma.game.count(),
      prisma.player.findUnique({
        where: { id: "player-mira" },
        select: { handle: true },
      }),
    ]);

    return {
      playerCount,
      gameCount,
      featuredHandle: featured?.handle ?? "mira",
    };
  });
}

export async function getProfileSnapshot(
  playerId = "player-mira",
): Promise<ProfileSnapshot | null> {
  return withDatabase(async (prisma) => {
    const player = await prisma.player.findUnique({
      where: { id: playerId },
      include: {
        whiteGames: {
          include: { black: true },
          orderBy: { playedAt: "desc" },
        },
        blackGames: {
          include: { white: true },
          orderBy: { playedAt: "desc" },
        },
      },
    });

    if (!player) {
      return null;
    }

    const games: ProfileGame[] = [
      ...player.whiteGames.map((game) => ({
        id: game.id,
        opponent: game.black.displayName,
        color: "white" as const,
        result: game.result,
        timeControl: game.timeControl,
        playedAt: game.playedAt.toISOString(),
      })),
      ...player.blackGames.map((game) => ({
        id: game.id,
        opponent: game.white.displayName,
        color: "black" as const,
        result: game.result,
        timeControl: game.timeControl,
        playedAt: game.playedAt.toISOString(),
      })),
    ].sort((a, b) => b.playedAt.localeCompare(a.playedAt));

    return {
      handle: player.handle,
      displayName: player.displayName,
      title: player.title,
      rating: player.rating,
      country: player.country,
      bio: player.bio,
      games,
    };
  });
}

export async function getDatabaseHealth(): Promise<{
  ok: true;
  playerCount: number;
  gameCount: number;
}> {
  return withDatabase(async (prisma) => {
    await prisma.$queryRaw`SELECT 1`;
    const [playerCount, gameCount] = await Promise.all([
      prisma.player.count(),
      prisma.game.count(),
    ]);
    return { ok: true, playerCount, gameCount };
  });
}
