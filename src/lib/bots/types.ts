export type BotGameMoveView = {
  ply: number;
  san: string;
  uci: string;
};

export type BotGameView = {
  id: string;
  characterId: string;
  botName: string;
  botElo: number;
  targetElo: number;
  archetype: string;
  mode: string;
  playerColor: "w" | "b";
  startFen: string;
  fen: string;
  status: "active" | "finished";
  result: string | null;
  endReason: string | null;
  version: number;
  clockId: string;
  whiteMs: number | null;
  blackMs: number | null;
  incrementMs: number;
  turnStartedAt: string | null;
  yourTurn: boolean;
  moves: BotGameMoveView[];
  greeting: string | null;
  reaction: string | null;
  dialogues: boolean;
  series: {
    id: string;
    targetWins: number;
    userWins: number;
    botWins: number;
    draws: number;
    status: string;
  } | null;
  tournament: {
    id: string;
    level: string;
    stageIndex: number;
    stageWins: number;
    status: string;
  } | null;
  outcomeForUser: "win" | "loss" | "draw" | null;
};
