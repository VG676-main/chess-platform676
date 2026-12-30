import { randomUUID } from "node:crypto";
import type { Color, Square } from "chess.js";
import { nextAdaptiveElo, challengeElo } from "@/lib/bots/adaptive";
import { adaptiveCharacter, adaptiveCharacterId, characterForElo, characters, galleryCharacters, getCharacter } from "@/lib/bots/characters";
import { greetingFor, reactionFor } from "@/lib/bots/dialogue";
import { clockForMode, isBotMode, thinkFactorForClock } from "@/lib/bots/modes";
import { archetypes, thinkDelayMs, type ArchetypeId } from "@/lib/bots/personalities";
import { START_FEN, validateStartFen } from "@/lib/bots/position";
import { measuredElo, nearestLevel, normalizeElo } from "@/lib/bots/strength";
import { getTournament } from "@/lib/bots/tournaments";
import type { BotGameView } from "@/lib/bots/types";
import {
  createGame,
  getOutcome,
  isFinished,
  tryMove,
  type PromotionPiece,
} from "@/lib/chess/rules";
import { chooseBotMove, evaluateForBot } from "@/server/bots/choose";
import { recordBotGameHistory } from "@/server/history";
import { withDatabase } from "@/server/db";
import type { SessionAccount } from "@/server/session";
import type { BotGame, Prisma, PrismaClient } from "@/generated/prisma/client";

const SQUARE = /^[a-h][1-8]$/;

type Db = PrismaClient | Prisma.TransactionClient;

export type BotActionResult =
  | { ok: true; game: BotGameView }
  | { ok: false; status: number; message: string; game?: BotGameView };

function outcomeForUser(game: { playerColor: string; result: string | null }): "win" | "loss" | "draw" | null {
  if (!game.result) return null;
  if (game.result === "1/2-1/2") return "draw";
  const userWhite = game.playerColor === "w";
  if (game.result === "1-0") return userWhite ? "win" : "loss";
  return userWhite ? "loss" : "win";
}

function replay(startFen: string, sans: string[]) {
  const game = createGame(startFen);
  for (const san of sans) {
    const played = game.move(san);
    if (!played) throw new Error("Stored bot history is invalid");
  }
  return game;
}

async function loadMoves(db: Db, gameId: string) {
  return db.botGameMove.findMany({ where: { gameId }, orderBy: { ply: "asc" } });
}

function remainingClock(game: BotGame, now = Date.now()) {
  if (game.whiteMs == null || game.blackMs == null || !game.turnStartedAt || game.status !== "active") {
    return { whiteMs: game.whiteMs, blackMs: game.blackMs, flagged: null as Color | null };
  }
  const board = createGame(game.fen);
  const elapsed = Math.max(0, now - game.turnStartedAt.getTime());
  const whiteMs = board.turn() === "w" ? game.whiteMs - elapsed : game.whiteMs;
  const blackMs = board.turn() === "b" ? game.blackMs - elapsed : game.blackMs;
  const flagged = whiteMs <= 0 ? "w" : blackMs <= 0 ? "b" : null;
  return { whiteMs: Math.max(0, whiteMs), blackMs: Math.max(0, blackMs), flagged };
}

function toView(
  game: BotGame,
  moves: { ply: number; san: string; uci: string }[],
  series: BotGameView["series"],
  tournament: BotGameView["tournament"],
  dialogues: boolean,
): BotGameView {
  const clocks = remainingClock(game);
  const board = createGame(game.fen);
  const yourTurn = game.status === "active" && board.turn() === game.playerColor;
  return {
    id: game.id,
    characterId: game.characterId,
    botName: game.botName,
    botElo: game.botElo,
    targetElo: game.targetElo,
    archetype: game.archetype,
    mode: game.mode,
    playerColor: game.playerColor === "b" ? "b" : "w",
    startFen: game.startFen,
    fen: game.fen,
    status: game.status === "finished" ? "finished" : "active",
    result: game.result,
    endReason: game.endReason,
    version: game.version,
    clockId: game.clockId,
    whiteMs: clocks.whiteMs,
    blackMs: clocks.blackMs,
    incrementMs: game.incrementMs,
    turnStartedAt: game.turnStartedAt?.toISOString() ?? null,
    yourTurn,
    moves: moves.map((move) => ({ ply: move.ply, san: move.san, uci: move.uci })),
    greeting: dialogues ? game.greeting : null,
    reaction: dialogues ? game.reaction : null,
    dialogues,
    series,
    tournament,
    outcomeForUser: outcomeForUser(game),
  };
}

async function viewOf(db: Db, game: BotGame, dialogues: boolean): Promise<BotGameView> {
  const moves = await loadMoves(db, game.id);
  const series = game.seriesId
    ? await db.botSeries.findUnique({ where: { id: game.seriesId } })
    : null;
  const tournament = game.tournamentId
    ? await db.botTournament.findUnique({ where: { id: game.tournamentId } })
    : null;
  return toView(
    game,
    moves,
    series
      ? {
          id: series.id,
          targetWins: series.targetWins,
          userWins: series.userWins,
          botWins: series.botWins,
          draws: series.draws,
          status: series.status,
        }
      : null,
    tournament
      ? {
          id: tournament.id,
          level: tournament.level,
          stageIndex: tournament.stageIndex,
          stageWins: tournament.stageWins,
          status: tournament.status,
        }
      : null,
    dialogues,
  );
}

function finishResult(board: ReturnType<typeof createGame>, startFen: string): { result: string; reason: string } | null {
  const outcome = getOutcome(board, startFen);
  if (!isFinished(outcome)) return null;
  if (outcome.kind === "checkmate") {
    return { result: outcome.winner === "w" ? "1-0" : "0-1", reason: "checkmate" };
  }
  if (outcome.kind === "stalemate") return { result: "1/2-1/2", reason: "stalemate" };
  if (outcome.kind === "insufficient") return { result: "1/2-1/2", reason: "insufficient" };
  if (outcome.kind === "seventy-five") return { result: "1/2-1/2", reason: "seventy-five" };
  return { result: "1/2-1/2", reason: "fivefold" };
}

async function settleProgress(db: Db, game: BotGame) {
  const outcome = outcomeForUser(game);
  if (!outcome || game.status !== "finished") return;

  if (game.seriesId) {
    const series = await db.botSeries.findUnique({ where: { id: game.seriesId } });
    if (series && series.status === "active") {
      const userWins = series.userWins + (outcome === "win" ? 1 : 0);
      const botWins = series.botWins + (outcome === "loss" ? 1 : 0);
      const draws = series.draws + (outcome === "draw" ? 1 : 0);
      const done = userWins >= series.targetWins || botWins >= series.targetWins;
      await db.botSeries.update({
        where: { id: series.id },
        data: {
          userWins,
          botWins,
          draws,
          status: done ? "finished" : "active",
          finishedAt: done ? new Date() : null,
        },
      });
    }
  }

  if (game.tournamentId) {
    const tournament = await db.botTournament.findUnique({ where: { id: game.tournamentId } });
    const def = tournament ? getTournament(tournament.level) : null;
    if (tournament && def && tournament.status === "active") {
      if (outcome === "win") {
        const stage = def.stages[tournament.stageIndex];
        const stageWins = tournament.stageWins + 1;
        if (stage && stageWins >= stage.winsNeeded) {
          const nextIndex = tournament.stageIndex + 1;
          if (nextIndex >= def.stages.length) {
            await db.botTournament.update({
              where: { id: tournament.id },
              data: { stageWins, status: "finished", finishedAt: new Date() },
            });
            await db.accountAchievement.upsert({
              where: { accountId_achievementId: { accountId: game.accountId, achievementId: def.rewardId } },
              create: { accountId: game.accountId, achievementId: def.rewardId },
              update: {},
            });
          } else {
            await db.botTournament.update({
              where: { id: tournament.id },
              data: { stageIndex: nextIndex, stageWins: 0 },
            });
          }
        } else {
          await db.botTournament.update({
            where: { id: tournament.id },
            data: { stageWins },
          });
        }
      }
    }
  }

  if (game.mode === "adaptive") {
    const account = await db.account.findUnique({ where: { id: game.accountId } });
    if (account?.adaptiveEnabled) {
      await db.account.update({
        where: { id: account.id },
        data: {
          adaptiveElo: nextAdaptiveElo({
            current: account.adaptiveElo,
            botElo: game.targetElo,
            outcome,
          }),
        },
      });
    }
  }
}

async function markFinished(
  db: Db,
  game: BotGame,
  result: string,
  reason: string,
  dialogues: boolean,
) {
  const outcome = outcomeForUser({ playerColor: game.playerColor, result });
  const reaction =
    dialogues && outcome ? reactionFor(outcome === "win" ? "loss" : outcome === "loss" ? "win" : "draw", game.botName) : null;
  const updated = await db.botGame.update({
    where: { id: game.id },
    data: {
      status: "finished",
      result,
      endReason: reason,
      finishedAt: new Date(),
      turnStartedAt: null,
      drawOfferedBy: null,
      reaction,
      version: { increment: 1 },
      whiteMs: remainingClock(game).whiteMs,
      blackMs: remainingClock(game).blackMs,
    },
  });
  await settleProgress(db, updated);
  await recordBotGameHistory(db, updated.id);
  return updated;
}

async function applyTimeoutIfNeeded(db: Db, game: BotGame, dialogues: boolean) {
  const clocks = remainingClock(game);
  if (!clocks.flagged || game.status !== "active") return game;
  const result = clocks.flagged === "w" ? "0-1" : "1-0";
  return markFinished(db, game, result, "timeout", dialogues);
}

function spendClock(game: BotGame, mover: Color) {
  const clocks = remainingClock(game);
  if (clocks.whiteMs == null || clocks.blackMs == null) {
    return { whiteMs: clocks.whiteMs, blackMs: clocks.blackMs };
  }
  return {
    whiteMs: mover === "w" ? clocks.whiteMs + game.incrementMs : clocks.whiteMs,
    blackMs: mover === "b" ? clocks.blackMs + game.incrementMs : clocks.blackMs,
  };
}

const botTurns = new Map<string, Promise<void>>();

async function playBotTurn(gameId: string) {
  const running = botTurns.get(gameId);
  if (running) {
    await running;
    return;
  }
  const task = playBotTurnNow(gameId).finally(() => {
    botTurns.delete(gameId);
  });
  botTurns.set(gameId, task);
  await task;
}

async function playBotTurnNow(gameId: string) {
  const prepared = await withDatabase(async (prisma) => {
    const game = await prisma.botGame.findUnique({ where: { id: gameId } });
    if (!game || game.status !== "active") return null;
    const account = await prisma.account.findUnique({ where: { id: game.accountId } });
    const timed = await applyTimeoutIfNeeded(prisma, game, account?.botDialogues ?? true);
    if (timed.status !== "active") return null;
    const board = createGame(timed.fen);
    if (board.turn() === timed.playerColor) return null;
    const character = getCharacter(timed.characterId);
    return { game: timed, character, dialogues: account?.botDialogues ?? true };
  });
  if (!prepared?.character) return;

  const delay = thinkDelayMs(
    prepared.character.archetype,
    prepared.game.targetElo,
    thinkFactorForClock(prepared.game.clockId),
    prepared.character.id,
  );
  await new Promise((resolve) => setTimeout(resolve, Math.min(delay, prepared.game.clockId === "blitz" ? 500 : 1200)));

  const chosen = await chooseBotMove({
    fen: prepared.game.fen,
    historyLength: (await withDatabase((prisma) => loadMoves(prisma, gameId))).length,
    elo: prepared.game.targetElo,
    archetype: prepared.character.archetype,
    characterId: prepared.character.id,
    preferredFamilies: prepared.character.openings,
  });

  await withDatabase(async (prisma) => {
    const game = await prisma.botGame.findUnique({ where: { id: gameId } });
    if (!game || game.status !== "active") return;
    const account = await prisma.account.findUnique({ where: { id: game.accountId } });
    const timed = await applyTimeoutIfNeeded(prisma, game, account?.botDialogues ?? true);
    if (timed.status !== "active") return;
    const moves = await loadMoves(prisma, gameId);
    const board = replay(timed.startFen, moves.map((move) => move.san));
    if (board.turn() === timed.playerColor) return;
    const played = board.move(chosen.san);
    if (!played) throw new Error("Bot move rejected");
    const mover: Color = timed.playerColor === "w" ? "b" : "w";
    const clocks = spendClock(timed, mover);
    await prisma.botGameMove.create({
      data: {
        id: randomUUID(),
        gameId,
        ply: moves.length + 1,
        san: played.san,
        uci: chosen.uci,
        playedBy: "bot",
      },
    });
    const ending = finishResult(board, timed.startFen);
    const updated = await prisma.botGame.update({
      where: { id: gameId },
      data: {
        fen: board.fen(),
        whiteMs: clocks.whiteMs,
        blackMs: clocks.blackMs,
        turnStartedAt: ending ? null : new Date(),
        version: { increment: 1 },
        drawOfferedBy: null,
      },
    });
    if (ending) {
      await markFinished(prisma, { ...updated, fen: board.fen() }, ending.result, ending.reason, account?.botDialogues ?? true);
    }
  });
}

function pickColor(value: string | undefined, fallback: Color): Color {
  if (value === "black" || value === "b") return "b";
  if (value === "white" || value === "w") return "w";
  if (value === "random") return Math.random() < 0.5 ? "w" : "b";
  return fallback;
}

export async function createBotGame(
  session: SessionAccount,
  input: {
    mode?: string;
    characterId?: string;
    elo?: number;
    color?: string;
    fen?: string;
    clock?: string;
    seriesWins?: number;
    seriesId?: string;
    tournamentId?: string;
  },
): Promise<BotActionResult> {
  const mode = input.mode && isBotMode(input.mode) ? input.mode : "ordinary";
  const account = await withDatabase((prisma) =>
    prisma.account.findUnique({ where: { id: session.id } }),
  );
  if (!account) return { ok: false, status: 404, message: "Аккаунт не найден." };

  let targetElo = 1000;
  let character = input.characterId ? getCharacter(input.characterId) : null;
  let tournamentId = input.tournamentId ?? null;
  let seriesId = input.seriesId ?? null;

  if (mode === "series" && character?.id === adaptiveCharacterId) {
    character = characterForElo(typeof input.elo === "number" ? normalizeElo(input.elo) : 1000);
  }

  if ((mode === "adaptive" || character?.id === adaptiveCharacterId) && mode !== "series") {
    targetElo = account.adaptiveEnabled ? account.adaptiveElo : 1000;
    character = adaptiveCharacter;
  } else if (mode === "challenge") {
    targetElo = challengeElo(account.adaptiveElo);
    character = characterForElo(targetElo);
  } else if (mode === "random") {
    character = characters[Math.floor(Math.random() * characters.length)] ?? characterForElo(1000);
    targetElo = character.targetElo;
  } else if (mode === "character") {
    if (!character) return { ok: false, status: 400, message: "Выберите персонажа." };
    targetElo = character.targetElo;
  } else if (input.tournamentId) {
    const tournament = await withDatabase((prisma) =>
      prisma.botTournament.findFirst({ where: { id: input.tournamentId, accountId: session.id } }),
    );
    const def = tournament ? getTournament(tournament.level) : null;
    const stage = def?.stages[tournament?.stageIndex ?? 0];
    if (!tournament || !def || tournament.status !== "active" || !stage) {
      return { ok: false, status: 400, message: "Турнир недоступен." };
    }
    targetElo = stage.botElo;
    character = characterForElo(targetElo);
    tournamentId = tournament.id;
  } else if (seriesId) {
    const activeSeriesId = seriesId;
    const series = await withDatabase((prisma) =>
      prisma.botSeries.findFirst({ where: { id: activeSeriesId, accountId: session.id } }),
    );
    if (!series || series.status !== "active") {
      return { ok: false, status: 400, message: "Серия уже завершена." };
    }
    targetElo = series.targetElo;
    character = getCharacter(series.characterId) ?? characterForElo(targetElo);
    if (character.id === adaptiveCharacterId) character = characterForElo(targetElo);
  } else {
    if (typeof input.elo === "number") targetElo = normalizeElo(input.elo);
    else if (character) targetElo = character.targetElo;
    if (!character || Math.abs(character.targetElo - targetElo) > 80) {
      character = characterForElo(targetElo);
    }
  }

  if (!character) character = characterForElo(targetElo);
  const storedMode = character.id === adaptiveCharacterId && mode !== "series" ? "adaptive" : mode;
  const start = mode === "blitz" || mode === "series" || mode === "challenge"
    ? { ok: true as const, fen: START_FEN }
    : validateStartFen(input.fen);
  if (!start.ok) return { ok: false, status: 400, message: start.message };

  const clock = clockForMode(mode, input.clock);
  const playerColor = pickColor(input.color, "w");
  const dialogues = account.botDialogues;

  if (mode === "series" && !seriesId) {
    const wins = Math.max(1, Math.min(10, Math.round(input.seriesWins ?? 2)));
    seriesId = randomUUID();
    await withDatabase((prisma) =>
      prisma.botSeries.create({
        data: {
          id: seriesId!,
          accountId: session.id,
          characterId: character!.id,
          targetElo,
          targetWins: wins,
          status: "active",
        },
      }),
    );
  }

  const id = randomUUID();
  const created = await withDatabase((prisma) =>
    prisma.botGame.create({
      data: {
        id,
        accountId: session.id,
        characterId: character!.id,
        botName: character!.name,
        botElo: measuredElo(targetElo),
        targetElo,
        archetype: character!.archetype,
        mode: storedMode,
        playerColor,
        startFen: start.fen,
        fen: start.fen,
        playerRatingStart: account.rating,
        status: "active",
        clockId: clock.id,
        whiteMs: clock.initialMs,
        blackMs: clock.initialMs,
        incrementMs: clock.incrementMs,
        turnStartedAt: new Date(),
        greeting: dialogues ? greetingFor(character!.archetype, character!.name, character!.motto) : null,
        seriesId,
        tournamentId,
      },
    }),
  );

  const board = createGame(start.fen);
  if (board.turn() !== playerColor) {
    await playBotTurn(id);
  }

  const fresh = await withDatabase(async (prisma) => {
    const game = await prisma.botGame.findUniqueOrThrow({ where: { id: created.id } });
    return viewOf(prisma, game, dialogues);
  });
  return { ok: true, game: fresh };
}

export async function getBotGame(session: SessionAccount, gameId: string): Promise<BotActionResult> {
  const view = await withDatabase(async (prisma) => {
    const game = await prisma.botGame.findFirst({ where: { id: gameId, accountId: session.id } });
    if (!game) return null;
    const account = await prisma.account.findUnique({ where: { id: session.id } });
    const timed = await applyTimeoutIfNeeded(prisma, game, account?.botDialogues ?? true);
    return viewOf(prisma, timed, account?.botDialogues ?? true);
  });
  if (!view) return { ok: false, status: 404, message: "Партия не найдена." };
  if (view.status === "active" && !view.yourTurn) {
    await playBotTurn(gameId);
    const again = await withDatabase(async (prisma) => {
      const game = await prisma.botGame.findFirst({ where: { id: gameId, accountId: session.id } });
      const account = await prisma.account.findUnique({ where: { id: session.id } });
      return game ? viewOf(prisma, game, account?.botDialogues ?? true) : null;
    });
    if (again) return { ok: true, game: again };
  }
  return { ok: true, game: view };
}

export async function listBotGames(accountId: string) {
  return withDatabase(async (prisma) => {
    const games = await prisma.botGame.findMany({
      where: { accountId },
      orderBy: { createdAt: "desc" },
      take: 40,
    });
    return games.map((game) => ({
      id: game.id,
      botName: game.botName,
      botElo: game.botElo,
      mode: game.mode,
      status: game.status,
      result: game.result,
      outcomeForUser: outcomeForUser(game),
      createdAt: game.createdAt.toISOString(),
    }));
  });
}

export async function playBotUserMove(
  session: SessionAccount,
  gameId: string,
  input: {
    from: string;
    to: string;
    promotion?: string;
    expectedVersion: number;
    clientMoveId: string;
  },
): Promise<BotActionResult> {
  if (!SQUARE.test(input.from) || !SQUARE.test(input.to) || !input.clientMoveId) {
    return { ok: false, status: 400, message: "Ход записан неверно." };
  }

  const applied = await withDatabase(async (prisma) => {
    const game = await prisma.botGame.findFirst({ where: { id: gameId, accountId: session.id } });
    if (!game) return { ok: false as const, status: 404, message: "Партия не найдена." };
    const account = await prisma.account.findUnique({ where: { id: session.id } });
    const dialogues = account?.botDialogues ?? true;
    const timed = await applyTimeoutIfNeeded(prisma, game, dialogues);
    if (timed.status !== "active") {
      return { ok: false as const, status: 409, message: "Партия уже завершена.", game: await viewOf(prisma, timed, dialogues) };
    }

    const seen = JSON.parse(timed.clientMoveIds || "[]") as string[];
    if (seen.includes(input.clientMoveId)) {
      return { ok: true as const, game: await viewOf(prisma, timed, dialogues), botToMove: false };
    }
    if (timed.version !== input.expectedVersion) {
      return { ok: false as const, status: 409, message: "Позиция уже изменилась.", game: await viewOf(prisma, timed, dialogues) };
    }

    const moves = await loadMoves(prisma, gameId);
    const board = replay(timed.startFen, moves.map((move) => move.san));
    if (board.turn() !== timed.playerColor) {
      return { ok: false as const, status: 409, message: "Сейчас ход бота.", game: await viewOf(prisma, timed, dialogues) };
    }

    const promotion = ["q", "r", "b", "n"].includes(input.promotion ?? "")
      ? (input.promotion as PromotionPiece)
      : undefined;
    const attempt = tryMove(board, input.from as Square, input.to as Square, promotion, timed.startFen);
    if (!attempt.ok) {
      return {
        ok: false as const,
        status: 400,
        message: attempt.reason === "promotion-required" ? "Выберите фигуру для превращения." : "Такой ход нельзя сделать.",
      };
    }

    const clocks = spendClock(timed, timed.playerColor === "b" ? "b" : "w");
    const history = board.history({ verbose: true });
    const last = history[history.length - 1];
    await prisma.botGameMove.create({
      data: {
        id: randomUUID(),
        gameId,
        ply: moves.length + 1,
        san: attempt.san,
        uci: `${input.from}${input.to}${promotion ?? ""}`,
        playedBy: "user",
      },
    });
    const ending = finishResult(board, timed.startFen);
    let updated = await prisma.botGame.update({
      where: { id: gameId },
      data: {
        fen: board.fen(),
        whiteMs: clocks.whiteMs,
        blackMs: clocks.blackMs,
        turnStartedAt: ending ? null : new Date(),
        version: { increment: 1 },
        clientMoveIds: JSON.stringify([...seen, input.clientMoveId].slice(-40)),
        drawOfferedBy: null,
      },
    });
    if (ending) {
      updated = await markFinished(prisma, updated, ending.result, ending.reason, dialogues);
    }
    void last;
    return {
      ok: true as const,
      game: await viewOf(prisma, updated, dialogues),
      botToMove: updated.status === "active",
    };
  });

  if (!applied.ok) return applied;
  if (applied.botToMove) await playBotTurn(gameId);
  const fresh = await getBotGame(session, gameId);
  return fresh;
}

export async function actOnBotGame(
  session: SessionAccount,
  gameId: string,
  action: string,
): Promise<BotActionResult> {
  const result = await withDatabase(async (prisma) => {
    const game = await prisma.botGame.findFirst({ where: { id: gameId, accountId: session.id } });
    if (!game) return { ok: false as const, status: 404, message: "Партия не найдена." };
    const account = await prisma.account.findUnique({ where: { id: session.id } });
    const dialogues = account?.botDialogues ?? true;
    const timed = await applyTimeoutIfNeeded(prisma, game, dialogues);
    if (timed.status !== "active") {
      return { ok: true as const, game: await viewOf(prisma, timed, dialogues), evaluate: false };
    }

    if (action === "resign") {
      const resultCode = timed.playerColor === "w" ? "0-1" : "1-0";
      const finished = await markFinished(prisma, timed, resultCode, "resign", dialogues);
      return { ok: true as const, game: await viewOf(prisma, finished, dialogues), evaluate: false };
    }

    if (action === "claim-draw") {
      const moves = await loadMoves(prisma, gameId);
      const board = replay(timed.startFen, moves.map((move) => move.san));
      const outcome = getOutcome(board, timed.startFen);
      if (outcome.kind !== "threefold" && outcome.kind !== "fifty") {
        return { ok: false as const, status: 400, message: "Сейчас нельзя потребовать ничью." };
      }
      const finished = await markFinished(prisma, timed, "1/2-1/2", outcome.kind, dialogues);
      return { ok: true as const, game: await viewOf(prisma, finished, dialogues), evaluate: false };
    }

    if (action === "offer-draw") {
      const updated = await prisma.botGame.update({
        where: { id: timed.id },
        data: { drawOfferedBy: "user", version: { increment: 1 } },
      });
      return {
        ok: true as const,
        game: await viewOf(prisma, updated, dialogues),
        evaluate: true as const,
        fen: timed.fen,
        botColor: (timed.playerColor === "w" ? "b" : "w") as "w" | "b",
        elo: timed.targetElo,
      };
    }

    if (action === "decline-draw") {
      const updated = await prisma.botGame.update({
        where: { id: timed.id },
        data: { drawOfferedBy: null, version: { increment: 1 } },
      });
      return { ok: true as const, game: await viewOf(prisma, updated, dialogues), evaluate: false };
    }

    return { ok: false as const, status: 400, message: "Неизвестное действие." };
  });

  if (!result.ok) return result;
  if (result.evaluate && "fen" in result && result.fen && result.botColor && result.elo) {
    const score = await evaluateForBot(result.fen, result.botColor, result.elo);
    if (score <= 40) {
      await withDatabase(async (prisma) => {
        const game = await prisma.botGame.findFirst({ where: { id: gameId, accountId: session.id } });
        if (!game || game.status !== "active") return;
        const account = await prisma.account.findUnique({ where: { id: session.id } });
        await markFinished(prisma, game, "1/2-1/2", "agreement", account?.botDialogues ?? true);
      });
    } else {
      await withDatabase((prisma) =>
        prisma.botGame.update({
          where: { id: gameId },
          data: { drawOfferedBy: null },
        }),
      );
    }
    return getBotGame(session, gameId);
  }
  return { ok: true, game: result.game };
}

export async function getBotPreferences(accountId: string) {
  return withDatabase(async (prisma) => {
    const account = await prisma.account.findUnique({ where: { id: accountId } });
    return {
      adaptiveElo: account?.adaptiveElo ?? 1000,
      adaptiveEnabled: account?.adaptiveEnabled ?? true,
      botDialogues: account?.botDialogues ?? true,
    };
  });
}

export async function updateBotPreferences(
  accountId: string,
  input: { adaptiveEnabled?: boolean; botDialogues?: boolean },
) {
  return withDatabase(async (prisma) => {
    const account = await prisma.account.update({
      where: { id: accountId },
      data: {
        adaptiveEnabled: input.adaptiveEnabled,
        botDialogues: input.botDialogues,
      },
    });
    return {
      adaptiveElo: account.adaptiveElo,
      adaptiveEnabled: account.adaptiveEnabled,
      botDialogues: account.botDialogues,
    };
  });
}

export async function startTournament(accountId: string, level: string) {
  const def = getTournament(level);
  if (!def) return { ok: false as const, status: 400, message: "Такого турнира нет." };
  const existing = await withDatabase((prisma) =>
    prisma.botTournament.findFirst({ where: { accountId, level, status: "active" } }),
  );
  if (existing) return { ok: true as const, tournament: existing };
  const tournament = await withDatabase((prisma) =>
    prisma.botTournament.create({
      data: { id: randomUUID(), accountId, level, status: "active" },
    }),
  );
  return { ok: true as const, tournament };
}

export async function listTournaments(accountId: string) {
  return withDatabase((prisma) =>
    prisma.botTournament.findMany({
      where: { accountId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  );
}

export async function botStatsForAccount(accountId: string) {
  return withDatabase(async (prisma) => {
    const games = await prisma.botGame.findMany({
      where: { accountId, status: "finished" },
      orderBy: { finishedAt: "desc" },
    });
    const byCharacter = new Map<string, typeof games>();
    for (const game of games) {
      const list = byCharacter.get(game.characterId) ?? [];
      list.push(game);
      byCharacter.set(game.characterId, list);
    }

    const opponents = galleryCharacters().map((character) => {
      const played = byCharacter.get(character.id) ?? [];
      let wins = 0;
      let losses = 0;
      let draws = 0;
      let streak = 0;
      let bestStreak = 0;
      const chronological = [...played].reverse();
      for (const game of chronological) {
        const outcome = outcomeForUser(game);
        if (outcome === "win") {
          wins += 1;
          streak += 1;
          bestStreak = Math.max(bestStreak, streak);
        } else {
          if (outcome === "loss") losses += 1;
          if (outcome === "draw") draws += 1;
          streak = 0;
        }
      }
      const total = played.length;
      return {
        characterId: character.id,
        name: character.name,
        games: total,
        wins,
        losses,
        draws,
        winRate: total === 0 ? 0 : Math.round((wins / total) * 100),
        lastGameAt: played[0]?.finishedAt?.toISOString() ?? null,
        bestWinStreak: bestStreak,
        balance: wins - losses,
        history: played.slice(0, 8).map((game) => ({
          id: game.id,
          outcome: outcomeForUser(game),
          finishedAt: game.finishedAt?.toISOString() ?? null,
          botElo: game.botElo,
        })),
      };
    });

    const totals = opponents.reduce(
      (sum, item) => ({
        games: sum.games + item.games,
        wins: sum.wins + item.wins,
        losses: sum.losses + item.losses,
        draws: sum.draws + item.draws,
      }),
      { games: 0, wins: 0, losses: 0, draws: 0 },
    );

    return {
      totals: {
        ...totals,
        winRate: totals.games === 0 ? 0 : Math.round((totals.wins / totals.games) * 100),
      },
      opponents: opponents.filter((item) => item.games > 0),
      chart: opponents
        .filter((item) => item.games > 0)
        .map((item) => ({ name: item.name, wins: item.wins, losses: item.losses, draws: item.draws })),
    };
  });
}

export function nearestBotLevel(elo: number) {
  return nearestLevel(elo);
}

export type { ArchetypeId };
export { archetypes };
