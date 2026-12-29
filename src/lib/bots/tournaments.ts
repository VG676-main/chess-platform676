export type TournamentLevel = "beginner" | "amateur" | "advanced" | "expert" | "master";

export type TournamentStage = {
  title: string;
  botElo: number;
  winsNeeded: number;
};

export type TournamentDef = {
  id: TournamentLevel;
  title: string;
  description: string;
  rewardId: string;
  rewardTitle: string;
  stages: TournamentStage[];
};

export const tournaments: TournamentDef[] = [
  {
    id: "beginner",
    title: "Beginner",
    description: "Победите трёх соперников около 400 и затем бота около 800.",
    rewardId: "ai-tournament-beginner",
    rewardTitle: "Турнир Beginner",
    stages: [
      { title: "Три победы над уровнем 400", botElo: 400, winsNeeded: 3 },
      { title: "Победа над уровнем 800", botElo: 800, winsNeeded: 1 },
    ],
  },
  {
    id: "amateur",
    title: "Amateur",
    description: "Победите ботов около 1000 и 1200.",
    rewardId: "ai-tournament-amateur",
    rewardTitle: "Турнир Amateur",
    stages: [
      { title: "Победа над уровнем 1000", botElo: 1000, winsNeeded: 1 },
      { title: "Победа над уровнем 1200", botElo: 1200, winsNeeded: 1 },
    ],
  },
  {
    id: "advanced",
    title: "Advanced",
    description: "Победите бота около 1500.",
    rewardId: "ai-tournament-advanced",
    rewardTitle: "Турнир Advanced",
    stages: [{ title: "Победа над уровнем 1500", botElo: 1500, winsNeeded: 1 }],
  },
  {
    id: "expert",
    title: "Expert",
    description: "Победите ботов около 1750 и 2000.",
    rewardId: "ai-tournament-expert",
    rewardTitle: "Турнир Expert",
    stages: [
      { title: "Победа над уровнем 1750", botElo: 1750, winsNeeded: 1 },
      { title: "Победа над уровнем 2000", botElo: 2000, winsNeeded: 1 },
    ],
  },
  {
    id: "master",
    title: "Master",
    description: "Победите ботов около 2200 и 2500.",
    rewardId: "ai-tournament-master",
    rewardTitle: "Турнир Master",
    stages: [
      { title: "Победа над уровнем 2200", botElo: 2200, winsNeeded: 1 },
      { title: "Победа над уровнем 2500", botElo: 2500, winsNeeded: 1 },
    ],
  },
];

export function getTournament(id: string) {
  return tournaments.find((item) => item.id === id) ?? null;
}
