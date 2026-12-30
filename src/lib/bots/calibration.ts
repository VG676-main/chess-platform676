export type CalibrationLevel = {
  targetElo: number;
  measuredElo: number;
  games: number;
  score: number;
  opponentElo: number;
  method: string;
};

export type CalibrationFile = {
  engine: string;
  calibratedAt: string;
  note: string;
  levels: CalibrationLevel[];
};
