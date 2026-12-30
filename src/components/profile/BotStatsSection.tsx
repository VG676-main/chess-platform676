import { Card } from "@/components/ui/Card";
import { botStatsForAccount } from "@/server/bot-games";

export async function BotStatsSection({ accountId }: { accountId: string }) {
  const stats = await botStatsForAccount(accountId);
  const maxGames = Math.max(1, ...stats.chart.map((item) => item.wins + item.losses + item.draws));

  return (
    <Card className="p-6">
      <p className="eyebrow">Профиль</p>
      <h2 className="display mt-2 text-3xl">AI Opponents</h2>
      <p className="muted mt-2 text-sm">
        Партии: {stats.totals.games}. Победы {stats.totals.wins}, поражения {stats.totals.losses}, ничьи {stats.totals.draws}. Процент побед {stats.totals.winRate}%.
      </p>
      {stats.chart.length > 0 ? (
        <div className="mt-4 grid gap-2">
          {stats.chart.map((item) => {
            const total = item.wins + item.losses + item.draws;
            return (
              <div key={item.name}>
                <div className="flex justify-between text-sm">
                  <span>{item.name}</span>
                  <span>
                    {item.wins}/{item.losses}/{item.draws}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--line)]">
                  <div
                    className="h-full bg-[var(--pine)]"
                    style={{ width: `${Math.round((total / maxGames) * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="muted mt-3 text-sm">Завершённых партий с ботами пока нет.</p>
      )}
      <div className="mt-5 grid gap-3">
        {stats.opponents.map((item) => (
          <div key={item.characterId} className="rounded-2xl bg-[var(--paper)] p-4">
            <p className="font-bold">{item.name}</p>
            <p className="muted mt-1 text-sm">
              Партий {item.games}, победы {item.wins}, поражения {item.losses}, ничьи {item.draws}, {item.winRate}%.
              Лучшая серия побед: {item.bestWinStreak}. Баланс: {item.balance}.
            </p>
            <p className="muted mt-1 text-sm">
              Последняя партия:{" "}
              {item.lastGameAt
                ? new Intl.DateTimeFormat("ru-RU", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Europe/Moscow",
                  }).format(new Date(item.lastGameAt))
                : "нет"}
            </p>
            <ul className="mt-2 text-sm">
              {item.history.map((game) => (
                <li key={game.id}>
                  {game.outcome === "win" ? "Победа" : game.outcome === "loss" ? "Поражение" : "Ничья"} · около {game.botElo}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}
