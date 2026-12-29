import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, describe, it } from "node:test";
import { getPrisma } from "./db";
import { ensureDatabase } from "./migrate";
import {
  acceptInvite,
  createMatch,
  getMatchForAccount,
  playMatchMove,
} from "./matches";
import type { SessionAccount } from "./session";

const suffix = randomUUID().slice(0, 8);

async function makeAccount(name: string): Promise<SessionAccount> {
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
    },
  });
  return {
    id,
    email: `${name}-${suffix}@example.test`,
    nickname: `${name}${suffix}`,
    emailVerified: true,
  };
}

describe("server match moves", { skip: !process.env.DATABASE_URL }, () => {
  const created: string[] = [];

  before(async () => {
    await ensureDatabase();
  });

  after(async () => {
    const prisma = getPrisma();
    if (created.length === 0) return;
    await prisma.notification.deleteMany({ where: { accountId: { in: created } } });
    await prisma.matchMove.deleteMany({
      where: { match: { creatorId: { in: created } } },
    });
    await prisma.match.deleteMany({ where: { creatorId: { in: created } } });
    await prisma.game.deleteMany({
      where: { OR: [{ whiteId: { in: created } }, { blackId: { in: created } }] },
    });
    await prisma.account.deleteMany({ where: { id: { in: created } } });
  });

  it("saves a legal move and rejects out-of-turn, stale, and repeated submissions", async () => {
    const white = await makeAccount("white");
    const black = await makeAccount("black");
    created.push(white.id, black.id);

    const createdMatch = await createMatch(white, {
      color: "white",
      responseDays: null,
    });
    assert.equal(createdMatch.ok, true);
    if (!createdMatch.ok) return;

    const token = createdMatch.match.invitePath?.split("/").pop();
    assert.ok(token);
    const accepted = await acceptInvite(black, token!);
    assert.equal(accepted.ok, true);
    if (!accepted.ok) return;

    const matchId = accepted.match.id;
    const first = await playMatchMove(white, matchId, {
      from: "e2",
      to: "e4",
      expectedVersion: accepted.match.version,
      clientMoveId: "move-1",
    });
    assert.equal(first.ok, true);
    if (!first.ok) return;
    assert.equal(first.match.moves.at(-1)?.san, "e4");

    const repeated = await playMatchMove(white, matchId, {
      from: "e2",
      to: "e4",
      expectedVersion: accepted.match.version,
      clientMoveId: "move-1",
    });
    assert.equal(repeated.ok, true);
    if (!repeated.ok) return;
    assert.equal(repeated.match.moves.length, 1);

    const outOfTurn = await playMatchMove(white, matchId, {
      from: "d2",
      to: "d4",
      expectedVersion: first.match.version,
      clientMoveId: "move-2",
    });
    assert.equal(outOfTurn.ok, false);

    const stale = await playMatchMove(black, matchId, {
      from: "e7",
      to: "e5",
      expectedVersion: accepted.match.version,
      clientMoveId: "move-3",
    });
    assert.equal(stale.ok, false);

    const reply = await playMatchMove(black, matchId, {
      from: "e7",
      to: "e5",
      expectedVersion: first.match.version,
      clientMoveId: "move-4",
    });
    assert.equal(reply.ok, true);

    const seenByWhite = await getMatchForAccount(white.id, matchId);
    assert.equal(seenByWhite.ok, true);
    if (!seenByWhite.ok) return;
    assert.deepEqual(
      seenByWhite.match.moves.map((move) => move.san),
      ["e4", "e5"],
    );
  });
});
