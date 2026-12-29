import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { HistoryFilter } from "@/lib/history/filter";
import type { HistorySummary } from "@/server/history";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Moscow",
  }).format(new Date(value));
}

function outcomeLabel(outcome: HistorySummary["outcome"]) {
  if (outcome === "win") return "Победа";
  if (outcome === "loss") return "Поражение";
  return "Ничья";
}

function Avatar({ src, name }: { src: string | null; name: string }) {
  return (
    <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-[var(--pine)] text-sm text-[#f7fbf8]">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        name.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}

export function HistoryList({
  games,
  filter,
  action,
  gameHref,
}: {
  games: HistorySummary[];
  filter: HistoryFilter;
  action: string;
  gameHref: (id: string) => string;
}) {
  return (
    <div className="grid gap-5">
      <Card className="p-5">
        <form className="grid gap-3 md:grid-cols-4" action={action} method="get">
          <label className="grid gap-1 text-sm font-bold">
            Результат
            <select
              name="outcome"
              defaultValue={filter.outcome ?? "all"}
              className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
            >
              <option value="all">Все партии</option>
              <option value="win">Победы</option>
              <option value="loss">Поражения</option>
              <option value="draw">Ничьи</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-bold">
            Соперник
            <input
              name="opponent"
              defaultValue={filter.opponent ?? ""}
              placeholder="Имя соперника"
              className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
            />
          </label>
          <label className="grid gap-1 text-sm font-bold">
            Тип партии
            <select
              name="source"
              defaultValue={filter.source ?? "all"}
              className="min-h-12 rounded-[14px] border border-[var(--line-strong)] bg-white px-3"
            >
              <option value="all">Все</option>
              <option value="bot">С ботом</option>
              <option value="match">С другом</option>
            </select>
          </label>
          <div className="flex items-end">
            <button type="submit" className="btn btn-primary w-full">
              Показать
            </button>
          </div>
        </form>
      </Card>
      {games.length === 0 ? (
        <Card className="p-5">
          <p className="muted text-sm">Подходящих завершённых партий нет.</p>
        </Card>
      ) : (
        <ul className="grid gap-3">
          {games.map((game) => (
            <li key={game.id}>
              <Link href={gameHref(game.id)} className="block">
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <Avatar src={game.whiteAvatar} name={game.whiteName} />
                    <Avatar src={game.blackAvatar} name={game.blackName} />
                    <div>
                      <p className="font-bold">
                        {game.whiteName} ({game.whiteRating ?? "—"}) — {game.blackName} ({game.blackRating ?? "—"})
                      </p>
                      <p className="muted text-sm">
                        {outcomeLabel(game.outcome)} · {game.result} · {game.moveCount} ход. · {formatDate(game.finishedAt)}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
