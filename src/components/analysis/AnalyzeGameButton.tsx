"use client";

import { useRouter } from "next/navigation";
import { buildPgn, START_FEN } from "@/lib/chess/pgn";

export function AnalyzeGameButton({
  startFen = START_FEN,
  moves,
  whiteName,
  blackName,
  result,
}: {
  startFen?: string;
  moves: string[];
  whiteName: string;
  blackName: string;
  result: string;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn-primary"
      onClick={() => {
        const pgn = buildPgn({
          whiteName,
          blackName,
          result,
          startedAt: new Date(),
          startFen,
          moves,
        });
        sessionStorage.setItem("larpchess_analysis_pgn", pgn);
        router.push("/analysis");
      }}
    >
      Анализировать партию
    </button>
  );
}
