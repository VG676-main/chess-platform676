import { getDatabaseHealth } from "@/server/queries";

export async function GET() {
  try {
    const health = await getDatabaseHealth();
    return Response.json({
      status: "ok",
      database: "connected",
      players: health.playerCount,
      games: health.gameCount,
    });
  } catch {
    return Response.json(
      {
        status: "error",
        database: "unavailable",
      },
      { status: 503 },
    );
  }
}
