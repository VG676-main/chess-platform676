import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { listAccountHistory } from "@/server/history";
import { getSessionAccount } from "@/server/session";

function outcomeLabel(outcome: "win" | "loss" | "draw") {
  if (outcome === "win") return "Победа";
  if (outcome === "loss") return "Поражение";
  return "Ничья";
}

export async function HistorySection({
  accountId,
  nickname,
}: {
  accountId: string;
  nickname: string;
}) {
  const session = await getSessionAccount();
  const history = await listAccountHistory(accountId, session?.id ?? null);
  const href = session?.id === accountId ? "/history" : `/u/${nickname.toLowerCase()}/history`;

  if (!history.ok) {
    return (
      <Card className="p-6">
        <h2 className="display text-3xl">История партий</h2>
        <p className="muted mt-2 text-sm">Игрок скрыл историю партий.</p>
      </Card>
    );
  }

  const recent = history.games.slice(0, 5);
  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="display text-3xl">История партий</h2>
        <Link href={href} className="btn btn-secondary">
          Вся история
        </Link>
      </div>
      {recent.length === 0 ? (
        <p className="muted mt-3 text-sm">Завершённых партий пока нет.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {recent.map((game) => (
            <li key={game.id}>
              <Link href={`${href}/${game.id}`} className="block rounded-2xl border border-[var(--line)] px-4 py-3">
                <p className="font-bold">
                  {game.whiteName} — {game.blackName}
                </p>
                <p className="muted text-sm">
                  {outcomeLabel(game.outcome)} против {game.opponentName} · {game.moveCount} ход.
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
