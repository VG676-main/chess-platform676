export type HistoryOutcome = "win" | "loss" | "draw";
export type HistorySource = "bot" | "match";

export type HistoryFilter = {
  outcome?: HistoryOutcome | "all";
  opponent?: string;
  source?: HistorySource | "all";
};

export type HistoryListItem = {
  outcome: HistoryOutcome;
  opponentName: string;
  source: HistorySource;
};

export function parseHistoryFilter(input: {
  outcome?: string;
  opponent?: string;
  source?: string;
}): HistoryFilter {
  const outcome =
    input.outcome === "win" || input.outcome === "loss" || input.outcome === "draw" ? input.outcome : "all";
  const source = input.source === "bot" || input.source === "match" ? input.source : "all";
  return {
    outcome,
    source,
    opponent: input.opponent?.trim() ?? "",
  };
}

export function filterHistory<T extends HistoryListItem>(games: T[], filter: HistoryFilter): T[] {
  const opponent = filter.opponent?.trim().toLowerCase() ?? "";
  return games.filter((game) => {
    if (filter.outcome && filter.outcome !== "all" && game.outcome !== filter.outcome) return false;
    if (filter.source && filter.source !== "all" && game.source !== filter.source) return false;
    if (opponent && !game.opponentName.toLowerCase().includes(opponent)) return false;
    return true;
  });
}

export function historyVisible(input: {
  isOwner: boolean;
  profileVisibility: string;
  showGameHistory: boolean;
}) {
  if (input.isOwner) return true;
  if (input.profileVisibility === "private") return false;
  return input.showGameHistory;
}
