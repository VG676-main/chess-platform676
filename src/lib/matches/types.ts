export type MatchMoveView = {
  ply: number;
  san: string;
  from: string;
  to: string;
  promotion: string | null;
};

export type MatchView = {
  id: string;
  status: string;
  version: number;
  fen: string;
  creatorColor: string;
  responseDays: number | null;
  turnDeadlineAt: string | null;
  drawOfferedBy: string | null;
  result: string | null;
  endReason: string | null;
  rematchOfferedBy: string | null;
  rematchMatchId: string | null;
  invitePath: string | null;
  white: { id: string; nickname: string } | null;
  black: { id: string; nickname: string } | null;
  creator: { id: string; nickname: string };
  opponent: { id: string; nickname: string } | null;
  moves: MatchMoveView[];
  turn: "w" | "b";
  yourColor: "w" | "b" | null;
  yourTurn: boolean;
  outcomeLabel: string;
};

export type MatchListItem = {
  id: string;
  status: string;
  opponentName: string;
  yourTurn: boolean;
  result: string | null;
  responseDays: number | null;
  turnDeadlineAt: string | null;
  updatedAt: string;
  invitePath: string | null;
};
