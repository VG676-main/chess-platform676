"use client";

import { useEffect, useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { useAppearance } from "@/components/customize/AppearanceProvider";
import { PieceMark } from "@/components/customize/PieceMark";
import { buildGameReport, classifyMove, classLabels, type GameReport, type PositionEval } from "@/lib/analysis/classify";
import { analysisLevels, type AnalysisLevelId } from "@/lib/analysis/levels";
import { importPgn, positionsFor } from "@/lib/analysis/pgn-import";
import { formatWhiteScore } from "@/lib/analysis/score";
import { boardById, pieceSetById } from "@/lib/customize/catalog";
import { boardTextureUrl } from "@/lib/customize/textures";
import { START_FEN } from "@/lib/chess/pgn";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

type LoadedGame = {
  startFen: string;
  moves: string[];
  whiteName: string;
  blackName: string;
  historyId: string | null;
};

async function analyzeFen(fen: string, level: AnalysisLevelId) {
  const response = await fetch("/api/analysis/position", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fen, level }),
  });
  const data = (await response.json()) as { ok?: boolean; message?: string; analysis?: PositionEval & { lines: PositionEval["lines"]; score: PositionEval["score"]; depth: number; preliminary: boolean; fen: string } };
  if (!response.ok || !data.ok || !data.analysis) throw new Error(data.message || "Анализ не выполнен.");
  return {
    fen: data.analysis.fen,
    depth: data.analysis.depth,
    requestedDepth: data.analysis.requestedDepth,
    preliminary: data.analysis.preliminary,
    score: data.analysis.score,
    lines: data.analysis.lines.map((line) => ({ san: line.san, score: line.score, depth: line.depth })),
  } satisfies PositionEval;
}

function MiniBoard({ fen }: { fen: string }) {
  const appearance = useAppearance();
  const board = boardById(appearance.boardId);
  const pieces = pieceSetById(appearance.pieceSetId);
  const game = useMemo(() => new Chess(fen), [fen]);
  return (
    <div className="grid grid-cols-8 overflow-hidden rounded-[16px] border border-black/10">
      {Array.from({ length: 64 }, (_, index) => {
        const file = index % 8;
        const rank = 8 - Math.floor(index / 8);
        const square = `${FILES[file]}${rank}` as Square;
        const dark = (file + rank) % 2 === 1;
        const color = dark ? appearance.colors.dark : appearance.colors.light;
        const piece = game.get(square);
        const texture = boardTextureUrl(board.pattern, color, file * 8 + rank);
        return (
          <div
            key={square}
            className="grid aspect-square place-items-center"
            style={{ backgroundColor: color, backgroundImage: texture ? `url(${texture})` : undefined, backgroundSize: "cover" }}
          >
            {piece ? (
              <PieceMark
                type={piece.type}
                color={piece.color}
                silhouette={pieces.silhouette}
                fill={piece.color === "w" ? appearance.colors.whitePiece : appearance.colors.blackPiece}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function AnalysisStudio({ historyId }: { historyId: string | null }) {
  const [level, setLevel] = useState<AnalysisLevelId>("standard");
  const [fen, setFen] = useState(START_FEN);
  const [pgn, setPgn] = useState(() => (typeof window === "undefined" ? "" : sessionStorage.getItem("larpchess_analysis_pgn") ?? ""));
  const [position, setPosition] = useState<PositionEval | null>(null);
  const [game, setGame] = useState<LoadedGame | null>(null);
  const [report, setReport] = useState<GameReport | null>(null);
  const [selected, setSelected] = useState(0);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    sessionStorage.removeItem("larpchess_analysis_pgn");
    if (!historyId) return;
    void fetch(`/api/analysis/history?id=${encodeURIComponent(historyId)}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { ok?: boolean; pgn?: string; analysis?: GameReport | null; level?: AnalysisLevelId | null; message?: string }) => {
        if (!data.ok || !data.pgn) {
          setError(data.message || "Партию открыть не удалось.");
          return;
        }
        setPgn(data.pgn);
        const imported = importPgn(data.pgn);
        setGame({ ...imported, historyId });
        if (data.analysis) setReport(data.analysis);
        if (data.level && data.level in analysisLevels) setLevel(data.level);
      })
      .catch(() => setError("Партию открыть не удалось."));
  }, [historyId]);

  async function runPosition() {
    setBusy(true);
    setError("");
    try {
      setPosition(await analyzeFen(fen, level));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Анализ не выполнен.");
    } finally {
      setBusy(false);
    }
  }

  async function runGame() {
    setBusy(true);
    setError("");
    setReport(null);
    try {
      const imported = importPgn(pgn);
      const loaded = { ...imported, historyId };
      setGame(loaded);
      const positions = positionsFor(imported.startFen, imported.moves);
      const evaluations: PositionEval[] = [];
      for (let index = 0; index < positions.length; index += 1) {
        setProgress(`Разбираем позицию ${index + 1} из ${positions.length}`);
        evaluations.push(await analyzeFen(positions[index]!, level));
      }
      const moves = imported.moves.map((san, index) =>
        classifyMove({ ply: index + 1, san, before: evaluations[index]!, after: evaluations[index + 1]! }),
      );
      const next = buildGameReport(moves);
      setReport(next);
      setSelected(0);
      setProgress("");
      localStorage.setItem(`larpchess_analysis_${level}`, JSON.stringify({ pgn, report: next }));
      if (historyId) {
        await fetch("/api/analysis/history", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: historyId, level, analysis: next }),
        });
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Разбор партии не выполнен.");
      setProgress("");
    } finally {
      setBusy(false);
    }
  }

  const selectedMove = report?.moves[selected] ?? null;
  const selectedFen = game && selectedMove ? positionsFor(game.startFen, game.moves)[selectedMove.ply] : fen;

  return (
    <div className="grid gap-5">
      <section className="card p-5">
        <h2 className="display text-2xl">Уровень анализа</h2>
        <p className="muted mt-2 text-sm leading-6">
          Чем глубже расчёт, тем больше времени и ресурсов он требует. Оценки считает Stockfish, без случайных чисел.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.values(analysisLevels).map((item) => (
            <button key={item.id} type="button" className={level === item.id ? "btn btn-primary" : "btn btn-secondary"} onClick={() => setLevel(item.id)}>
              {item.name}
            </button>
          ))}
        </div>
        <p className="muted mt-3 text-sm leading-6">{analysisLevels[level].note}</p>
      </section>

      <section className="card p-5">
        <h2 className="display text-2xl">Анализ позиции</h2>
        <label className="field mt-3">
          <span>Позиция FEN</span>
          <input value={fen} onChange={(event) => setFen(event.target.value)} />
        </label>
        <button type="button" className="btn btn-primary mt-3" disabled={busy} onClick={() => void runPosition()}>
          Разобрать позицию
        </button>
        {position ? (
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,280px)_1fr]">
            <MiniBoard fen={position.fen} />
            <div>
              <p className="text-lg font-bold">Оценка: {formatWhiteScore(position.score, position.fen.split(" ")[1] !== "b")}</p>
              <p className="muted mt-1 text-sm">
                Глубина {position.depth}
                {position.preliminary ? ". Оценка предварительная: движок не дошёл до запрошенной глубины." : "."}
              </p>
              <ol className="mt-3 grid gap-2 text-sm">
                {position.lines.map((line, index) => (
                  <li key={`${line.san.join(" ")}-${index}`}>
                    {index === 0 ? "Лучший ход" : `Вариант ${index + 1}`}: {line.san.slice(0, 8).join(" ")} · {formatWhiteScore(line.score, position.fen.split(" ")[1] !== "b")}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ) : null}
      </section>

      <section className="card p-5">
        <h2 className="display text-2xl">Анализ партии</h2>
        <label className="field mt-3">
          <span>PGN</span>
          <textarea
            className="min-h-32 w-full rounded-2xl border border-[var(--line)] px-3 py-2"
            value={pgn}
            onChange={(event) => setPgn(event.target.value)}
            placeholder="Вставьте PGN завершённой партии"
          />
        </label>
        <button type="button" className="btn btn-primary mt-3" disabled={busy || !pgn.trim()} onClick={() => void runGame()}>
          Анализировать партию
        </button>
        {progress ? <p className="muted mt-3 text-sm">{progress}</p> : null}
        {report ? (
          <div className="mt-4 grid gap-4">
            <p className="text-sm leading-6">{report.summary}</p>
            <div className="grid gap-3 md:grid-cols-2">
              <ReportCard title="Белые" report={report.white} />
              <ReportCard title="Чёрные" report={report.black} />
            </div>
            <Highlight title="Лучший ход партии" move={report.bestMove} />
            <Highlight title="Худший ход партии" move={report.worstMove} />
            <Highlight title="Переломный момент" move={report.turningPoint} />
            <Highlight title="Самая сильная комбинация" move={report.combination} empty="Отдельной комбинации с выигрышем шансов движок не выделил." />
            <Highlight title="Сильное тактическое решение" move={report.tactic} empty="Тактического хода, который движок подтвердил как лучший, не нашлось." />
            {report.critical.length > 0 ? (
              <div>
                <h3 className="display text-xl">Критические ошибки</h3>
                <ul className="mt-2 grid gap-2 text-sm">
                  {report.critical.map((move) => (
                    <li key={move.ply}>{move.explanation}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="muted text-sm">Критических ошибок движок не отметил.</p>
            )}
            <div className="grid gap-4 lg:grid-cols-[minmax(0,280px)_1fr]">
              <MiniBoard fen={selectedFen || START_FEN} />
              <ol className="grid max-h-80 gap-1 overflow-auto text-sm">
                {report.moves.map((move, index) => (
                  <li key={move.ply}>
                    <button type="button" className={`text-left ${selected === index ? "font-bold" : ""}`} onClick={() => setSelected(index)}>
                      {move.color === "w" ? `${Math.ceil(move.ply / 2)}.` : `${Math.ceil(move.ply / 2)}...`} {move.san} · {classLabels[move.classification]}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            {selectedMove ? <p className="text-sm leading-6">{selectedMove.explanation}</p> : null}
          </div>
        ) : null}
      </section>
      {error ? <p className="text-sm text-[var(--clay)]">{error}</p> : null}
    </div>
  );
}

function ReportCard({ title, report }: { title: string; report: GameReport["white"] }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] p-4">
      <h3 className="display text-xl">{title}</h3>
      <p className="mt-2 text-sm">Точность: {report.accuracy.toFixed(1)}%</p>
      <p className="text-sm">Лучшие ходы: {report.best}</p>
      <p className="text-sm">Хорошие ходы: {report.good}</p>
      <p className="text-sm">Неточности: {report.inaccuracy}</p>
      <p className="text-sm">Ошибки: {report.mistake}</p>
      <p className="text-sm">Зевки: {report.blunder}</p>
      <p className="text-sm">Блестящие ходы: {report.brilliant}</p>
    </div>
  );
}

function Highlight({ title, move, empty }: { title: string; move: GameReport["bestMove"]; empty?: string }) {
  return (
    <div>
      <h3 className="display text-xl">{title}</h3>
      <p className="muted mt-1 text-sm leading-6">{move ? `${move.san}. ${move.explanation}` : empty || "Для этого пункта пока нет отдельного хода."}</p>
    </div>
  );
}
