import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, describe, it } from "node:test";
import { Chess } from "chess.js";
import { replayPosition, START_FEN } from "@/lib/chess/pgn";
import { actOnBotGame, createBotGame } from "./bot-games";
import { acceptInvite, createMatch, offerDraw, playMatchMove, resignMatch } from "./matches";
import { getPrisma } from "./db";
import { disposeEngine } from "./engine/stockfish";
import { getHistoryGame, listAccountHistory } from "./history";
import { ensureDatabase } from "./migrate";
import type { SessionAccount } from "./session";

const suffix = randomUUID().slice(0, 8);

async function makeAccount(name: string, rating: number): Promise<SessionAccount> {
  const prisma = getPrisma();
  const id = randomUUID();
  await prisma.account.create({
    data: {
      id,
      email: `${name}-${suffix}@example.test`,
      emailNormalized: `${name}-${suffix}@example.test`,
      nickname: `${name}${suffix}`,
      nicknameNormalized: `${name}${suffix}`.toLowerCase(),
      passwordHash: "test",
      emailVerifiedAt: new Date(),
      rating,
      maxRating: rating,
    },
  });
  return {
    id,
    email: `${name}-${suffix}@example.test`,
    nickname: `${name}${suffix}`,
    emailVerified: true,
  };
}

describe("saved game history", { skip: !process.env.DATABASE_URL }, () => {
  const created: string[] = [];

  before(async () => {
    await ensureDatabase();
  });

  after(async () => {
    await disposeEngine();
    const prisma = getPrisma();
    if (created.length === 0) return;
    await prisma.gameHistory.deleteMany({ where: { accountId: { in: created } } });
    await prisma.botGameMove.deleteMany({ where: { game: { accountId: { in: created } } } });
    await prisma.botGame.deleteMany({ where: { accountId: { in: created } } });
    await prisma.notification.deleteMany({ where: { accountId: { in: created } } });
    await prisma.matchMove.deleteMany({ where: { match: { creatorId: { in: created } } } });
    await prisma.match.deleteMany({
      where: { OR: [{ creatorId: { in: created } }, { opponentId: { in: created } }] },
    });
    await prisma.game.deleteMany({
      where: { OR: [{ whiteId: { in: created } }, { blackId: { in: created } }] },
    });
    await prisma.account.deleteMany({ where: { id: { in: created } } });
  });

  it("saves a finished match with result, PGN, FEN, and start ratings", async () => {
    const white = await makeAccount("histw", 1310);
    const black = await makeAccount("histb", 1420);
    created.push(white.id, black.id);
    const prisma = getPrisma();

    const createdMatch = await createMatch(white, { color: "white", responseDays: null });
    assert.equal(createdMatch.ok, true);
    if (!createdMatch.ok) return;
    const token = createdMatch.match.invitePath?.split("/").pop();
    assert.ok(token);
    const accepted = await acceptInvite(black, token!);
    assert.equal(accepted.ok, true);
    if (!accepted.ok) return;

    const first = await playMatchMove(white, accepted.match.id, {
      from: "e2",
      to: "e4",
      expectedVersion: accepted.match.version,
      clientMoveId: "hist-1",
    });
    assert.equal(first.ok, true);
    if (!first.ok) return;
    const reply = await playMatchMove(black, accepted.match.id, {
      from: "e7",
      to: "e5",
      expectedVersion: first.match.version,
      clientMoveId: "hist-2",
    });
    assert.equal(reply.ok, true);
    if (!reply.ok) return;

    await prisma.account.update({ where: { id: white.id }, data: { rating: 1500 } });
    const resigned = await resignMatch(white, accepted.match.id);
    assert.equal(resigned.ok, true);

    const whiteHistory = await listAccountHistory(white.id, white.id);
    assert.equal(whiteHistory.ok, true);
    if (!whiteHistory.ok) return;
    assert.equal(whiteHistory.games.length, 1);
    const summary = whiteHistory.games[0]!;
    assert.equal(summary.outcome, "loss");
    assert.equal(summary.result, "0-1");
    assert.equal(summary.playerColor, "w");
    assert.equal(summary.whiteName, white.nickname);
    assert.equal(summary.blackName, black.nickname);
    assert.equal(summary.whiteRating, 1310);
    assert.equal(summary.blackRating, 1420);
    assert.equal(summary.moveCount, 2);
    assert.equal(summary.opponentName, black.nickname);

    const detail = await getHistoryGame(summary.id, white.id);
    assert.equal(detail.ok, true);
    if (!detail.ok) return;
    assert.deepEqual(detail.game.moves, ["e4", "e5"]);
    assert.match(detail.game.pgn, /\[White "/);
    assert.match(detail.game.pgn, /1\. e4 e5 0-1/);
    assert.equal(detail.game.startFen, START_FEN);
    const board = new Chess(START_FEN);
    board.move("e4");
    board.move("e5");
    assert.equal(detail.game.finalFen, board.fen());
    assert.equal(replayPosition(detail.game.startFen, detail.game.moves, 0), START_FEN);
    assert.equal(replayPosition(detail.game.startFen, detail.game.moves, 1), replayPosition(START_FEN, ["e4"], 1));
    assert.equal(replayPosition(detail.game.startFen, detail.game.moves, 2), detail.game.finalFen);

    const blackHistory = await listAccountHistory(black.id, black.id);
    assert.equal(blackHistory.ok, true);
    if (!blackHistory.ok) return;
    assert.equal(blackHistory.games[0]?.outcome, "win");
    assert.equal(blackHistory.games[0]?.playerColor, "b");

    const whiteAwards = await prisma.accountAchievement.findMany({ where: { accountId: white.id } });
    const blackAwards = await prisma.accountAchievement.findMany({ where: { accountId: black.id } });
    assert.equal(whiteAwards.some((item) => item.achievementId === "first-game"), true);
    assert.equal(blackAwards.some((item) => item.achievementId === "first-win"), true);

    const wins = await listAccountHistory(black.id, black.id, { outcome: "win" });
    assert.equal(wins.ok, true);
    if (!wins.ok) return;
    assert.equal(wins.games.length, 1);
    const losses = await listAccountHistory(black.id, black.id, { outcome: "loss" });
    assert.equal(losses.ok, true);
    if (!losses.ok) return;
    assert.equal(losses.games.length, 0);
    const searched = await listAccountHistory(white.id, white.id, { opponent: black.nickname.slice(0, 6) });
    assert.equal(searched.ok, true);
    if (!searched.ok) return;
    assert.equal(searched.games.length, 1);
    const missed = await listAccountHistory(white.id, white.id, { opponent: "nobody-here" });
    assert.equal(missed.ok, true);
    if (!missed.ok) return;
    assert.equal(missed.games.length, 0);

    await prisma.account.update({
      where: { id: black.id },
      data: { profileVisibility: "private" },
    });
    const hiddenPrivate = await listAccountHistory(black.id, white.id);
    assert.equal(hiddenPrivate.ok, false);
    const ownerStillSees = await listAccountHistory(black.id, black.id);
    assert.equal(ownerStillSees.ok, true);

    await prisma.account.update({
      where: { id: black.id },
      data: { profileVisibility: "public", showGameHistory: false },
    });
    const hiddenSetting = await getHistoryGame(blackHistory.games[0]!.id, white.id);
    assert.equal(hiddenSetting.ok, false);
    const publicAgain = await listAccountHistory(white.id, black.id);
    assert.equal(publicAgain.ok, true);
  });

  it("saves an agreed draw and a finished bot game", async () => {
    const white = await makeAccount("drawh", 1200);
    const black = await makeAccount("drawb", 1210);
    created.push(white.id, black.id);

    const createdMatch = await createMatch(white, { color: "white", responseDays: null });
    assert.equal(createdMatch.ok, true);
    if (!createdMatch.ok) return;
    const token = createdMatch.match.invitePath?.split("/").pop();
    assert.ok(token);
    const accepted = await acceptInvite(black, token!);
    assert.equal(accepted.ok, true);
    if (!accepted.ok) return;
    const offered = await offerDraw(white, accepted.match.id, "offer");
    assert.equal(offered.ok, true);
    const drawn = await offerDraw(black, accepted.match.id, "accept");
    assert.equal(drawn.ok, true);

    const drawHistory = await listAccountHistory(white.id, white.id, { outcome: "draw", source: "match" });
    assert.equal(drawHistory.ok, true);
    if (!drawHistory.ok) return;
    assert.equal(drawHistory.games.length, 1);
    assert.equal(drawHistory.games[0]?.result, "1/2-1/2");
    assert.equal(drawHistory.games[0]?.moveCount, 0);

    const botGame = await createBotGame(white, {
      mode: "character",
      characterId: "oliver",
      color: "white",
    });
    assert.equal(botGame.ok, true);
    if (!botGame.ok) return;
    const resigned = await actOnBotGame(white, botGame.game.id, "resign");
    assert.equal(resigned.ok, true);

    const botHistory = await listAccountHistory(white.id, white.id, { source: "bot", opponent: "Oliver" });
    assert.equal(botHistory.ok, true);
    if (!botHistory.ok) return;
    assert.equal(botHistory.games.length, 1);
    const botSummary = botHistory.games[0]!;
    assert.equal(botSummary.outcome, "loss");
    assert.equal(botSummary.blackName, "Oliver");
    assert.equal(botSummary.whiteRating, 1200);
    assert.equal(botSummary.blackAvatar, "/bots/oliver.svg");
    const botDetail = await getHistoryGame(botSummary.id, white.id);
    assert.equal(botDetail.ok, true);
    if (!botDetail.ok) return;
    assert.match(botDetail.game.pgn, /\[Black "Oliver"\]/);
    assert.match(botDetail.game.pgn, /0-1/);
    assert.equal(botDetail.game.finalFen, START_FEN);
    assert.equal(botDetail.game.moveCount, 0);
  });
});
