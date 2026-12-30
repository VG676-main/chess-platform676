import { NextResponse } from "next/server";
import { openingCatalog, detectOpening } from "@/lib/openings/library";
import { getSessionAccount } from "@/server/session";
import { readOpeningBook } from "@/server/learning/store";
import { withDatabase } from "@/server/db";

export async function GET() {
  const account = await getSessionAccount();
  const book = account ? await readOpeningBook(account.id) : [];
  const games = account
    ? await withDatabase((prisma) =>
        prisma.gameHistory.findMany({
          where: { accountId: account.id },
          orderBy: { finishedAt: "desc" },
          take: 40,
          select: { movesJson: true, outcome: true },
        }),
      )
    : [];
  const played = new Map<string, { name: string; games: number; wins: number }>();
  for (const game of games) {
    const moves = JSON.parse(game.movesJson) as string[];
    const opening = detectOpening(moves);
    if (!opening) continue;
    const row = played.get(opening.name) ?? { name: opening.name, games: 0, wins: 0 };
    row.games += 1;
    if (game.outcome === "win") row.wins += 1;
    played.set(opening.name, row);
  }
  return NextResponse.json({
    ok: true,
    signedIn: Boolean(account),
    openings: openingCatalog.map((line) => ({
      id: line.id,
      name: line.name,
      family: line.family,
      familyLabel: line.familyLabel,
      idea: line.idea,
      moves: line.moves,
    })),
    book: book.map((row) => ({ lineId: row.lineId, note: row.note, favorite: row.favorite })),
    played: [...played.values()].sort((a, b) => b.games - a.games),
  });
}
