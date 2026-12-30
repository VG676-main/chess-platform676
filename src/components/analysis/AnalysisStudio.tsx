"use client";

import { useEffect, useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { AnalysisBoard, type BoardArrow } from "@/components/analysis/AnalysisBoard";
import { EvalGraph } from "@/components/analysis/EvalGraph";
import { buildGameReport, classifyMove, classLabels, type ClassifiedMove, type GameReport, type PositionEval } from "@/lib/analysis/classify";
import { analysisLevels, type AnalysisLevelId } from "@/lib/analysis/levels";
import { importPgn, positionsFor } from "@/lib/analysis/pgn-import";
import { formatWhiteScore } from "@/lib/analysis/score";
import { START_FEN } from "@/lib/chess/pgn";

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
  const data = (await response.json()) as { ok?: boolean; message?: string; analysis?: PositionEval };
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

function squaresOf(fen: string, san: string | undefined) {
  if (!san) return null;
  const game = new Chess(fen);
  try {
    const played = game.move(san);
    return played ? { from: played.from, to: played.to } : null;
  } catch {
    return null;
  }
}

function whiteChance(evaluation: PositionEval | undefined, fallback: number) {
  if (!evaluation) return fallback;
  if (evaluation.score.mate != null) {
    const whiteMate = evaluation.fen.split(" ")[1] === "b" ? -evaluation.score.mate : evaluation.score.mate;
    if (whiteMate > 0) return 100;
    if (whiteMate < 0) return 0;
  }
  const cp = evaluation.score.cp ?? 0;
  const whiteCp = evaluation.fen.split(" ")[1] === "b" ? -cp : cp;
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, whiteCp)))) - 1);
}

export function AnalysisStudio({ historyId }: { historyId: string | null }) {
  const [level, setLevel] = useState<AnalysisLevelId>("standard");
  const [fen, setFen] = useState(START_FEN);
  const [pgn, setPgn] = useState(() => (typeof window === "undefined" ? "" : sessionStorage.getItem("larpchess_analysis_pgn") ?? ""));
  const [position, setPosition] = useState<PositionEval | null>(null);
  const [preview, setPreview] = useState<string[] | null>(null);
  const [game, setGame] = useState<LoadedGame | null>(null);
  const [report, setReport] = useState<GameReport | null>(null);
  const [ply, setPly] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1200);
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
        if (data.analysis) {
          setReport(data.analysis);
          setPly(data.analysis.worstMove?.ply ?? 0);
        }
        if (data.level && data.level in analysisLevels) setLevel(data.level);
      })
      .catch(() => setError("Партию открыть не удалось."));
  }, [historyId]);

  useEffect(() => {
    if (!playing || !game) return;
    const timer = window.setInterval(() => {
      setPly((current) => {
        if (current >= game.moves.length) {
          window.clearInterval(timer);
          return current;
        }
        return current + 1;
      });
    }, speed);
    return () => window.clearInterval(timer);
  }, [playing, speed, game]);

  async function runPosition() {
    setBusy(true);
    setError("");
    setPreview(null);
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
    setPlaying(false);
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
      const next = { ...buildGameReport(moves), evaluations };
      setReport(next);
      setPly(next.worstMove?.ply ?? next.moves.length);
      setProgress("");
      localStorage.setItem(`larpchess_analysis_${level}`, JSON.stringify({ pgn, report: next }));
      if (historyId) {
        setProgress("Сервер сохраняет разбор Stockfish…");
        const saved = await fetch("/api/analysis/history", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: historyId, level }),
        });
        const savedData = (await saved.json().catch(() => null)) as {
          ok?: boolean;
          message?: string;
          analysis?: GameReport;
        } | null;
        if (!saved.ok || !savedData?.ok || !savedData.analysis) {
          throw new Error(savedData?.message || "Разбор показан, но сервер его не сохранил.");
        }
        setReport(savedData.analysis);
        setPly(savedData.analysis.worstMove?.ply ?? savedData.analysis.moves.length);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Разбор партии не выполнен.");
      setProgress("");
    } finally {
      setBusy(false);
    }
  }

  const positions = useMemo(() => (game ? positionsFor(game.startFen, game.moves) : []), [game]);
  const currentFen = positions[ply] ?? fen;
  const currentEval = report?.evaluations?.[ply] ?? null;
  const playedMove = ply > 0 ? report?.moves[ply - 1] ?? null : null;
  const graphPoints = useMemo(() => {
    if (!report) return [];
    if (report.evaluations?.length) return report.evaluations.map((item) => whiteChance(item, 50));
    return [50, ...report.moves.map((move) => (move.color === "w" ? move.winAfter : 100 - move.winAfter))];
  }, [report]);

  const boardFen = preview && position ? positionsFor(position.fen, preview).at(-1) ?? position.fen : position?.fen ?? fen;
  const positionArrows = useMemo(() => arrowsFor(position, preview), [position, preview]);
  const gameArrows = useMemo(() => {
    const arrows: BoardArrow[] = [];
    if (playedMove && game) {
      const before = positions[playedMove.ply - 1];
      const played = before ? squaresOf(before, playedMove.san) : null;
      if (played) arrows.push({ ...played, kind: "played" });
    }
    const bestNow = currentEval?.lines[0]?.san[0];
    const bestSquares = bestNow ? squaresOf(currentFen, bestNow) : null;
    if (bestSquares) arrows.push({ ...bestSquares, kind: "best" });
    return arrows;
  }, [playedMove, game, positions, currentEval, currentFen]);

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
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <AnalysisBoard fen={boardFen} lastMove={null} highlights={positionArrows.flatMap((arrow) => [arrow.from, arrow.to])} arrows={positionArrows} />
            <div>
              <p className="text-lg font-bold">Оценка: {formatWhiteScore(position.score, position.fen.split(" ")[1] !== "b")}</p>
              <p className="muted mt-1 text-sm">
                Глубина {position.depth}
                {position.preliminary ? ". Оценка предварительная: движок не дошёл до запрошенной глубины." : "."}
              </p>
              <ol className="mt-3 grid gap-2 text-sm">
                {position.lines.map((line, index) => (
                  <li key={`${line.san.join(" ")}-${index}`}>
                    <button type="button" className="text-left" onClick={() => setPreview(line.san.slice(0, 6))}>
                      {index === 0 ? "Лучший ход" : `Вариант ${index + 1}`}: {line.san.slice(0, 8).join(" ")} · {formatWhiteScore(line.score, position.fen.split(" ")[1] !== "b")}
                    </button>
                  </li>
                ))}
              </ol>
              {preview ? (
                <button type="button" className="btn btn-secondary mt-3" onClick={() => setPreview(null)}>
                  Вернуться к позиции
                </button>
              ) : null}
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
        {report && game ? (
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
                    <li key={move.ply}>
                      <button type="button" className="text-left" onClick={() => setPly(move.ply)}>
                        {move.explanation}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="muted text-sm">Критических ошибок движок не отметил.</p>
            )}

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <div className="grid gap-3">
                <AnalysisBoard
                  fen={currentFen}
                  lastMove={playedMove && positions[ply - 1] ? squaresOf(positions[ply - 1]!, playedMove.san) : null}
                  highlights={(playedMove?.insight?.highlights ?? []) as Square[]}
                  arrows={gameArrows}
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-secondary" onClick={() => { setPlaying(false); setPly(0); }}>В начало</button>
                  <button type="button" className="btn btn-secondary" onClick={() => { setPlaying(false); setPly((value) => Math.max(0, value - 1)); }}>Предыдущий ход</button>
                  <button type="button" className="btn btn-secondary" onClick={() => { setPlaying(false); setPly((value) => Math.min(game.moves.length, value + 1)); }}>Следующий ход</button>
                  <button type="button" className="btn btn-secondary" onClick={() => { setPlaying(false); setPly(game.moves.length); }}>В конец</button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      if (playing) {
                        setPlaying(false);
                        return;
                      }
                      if (ply >= game.moves.length) setPly(0);
                      setPlaying(true);
                    }}
                  >
                    {playing && ply < game.moves.length ? "Пауза" : "Смотреть партию"}
                  </button>
                </div>
                <label className="field">
                  <span>Скорость просмотра</span>
                  <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
                    <option value={1800}>Медленно</option>
                    <option value={1200}>Обычно</option>
                    <option value={600}>Быстро</option>
                  </select>
                </label>
                <EvalGraph points={graphPoints} ply={ply} onSelect={(next) => { setPlaying(false); setPly(next); }} />
              </div>
              <div className="grid gap-3">
                <p className="text-lg font-bold">
                  Оценка: {currentEval ? formatWhiteScore(currentEval.score, currentEval.fen.split(" ")[1] !== "b") : playedMove ? formatWhiteScore(playedMove.evalAfterWhite, true) : "ещё нет"}
                </p>
                <p className="muted text-sm">
                  {currentEval
                    ? `Глубина ${currentEval.depth}${currentEval.preliminary ? ". Оценка предварительная: движок не дошёл до запрошенной глубины." : "."}`
                    : "Для этой сохранённой партии глубина появится после нового разбора."}
                </p>
                {currentEval?.lines.length ? (
                  <ol className="grid gap-1 text-sm">
                    {currentEval.lines.map((line, index) => (
                      <li key={`${line.san.join(" ")}-${index}`}>
                        {index === 0 ? "Лучший ход" : `Вариант ${index + 1}`}: {line.san.slice(0, 8).join(" ")}
                      </li>
                    ))}
                  </ol>
                ) : null}
                <ol className="grid max-h-80 gap-1 overflow-auto text-sm">
                  {report.moves.map((move) => (
                    <li key={move.ply}>
                      <button type="button" className={`text-left ${ply === move.ply ? "font-bold" : ""}`} onClick={() => { setPlaying(false); setPly(move.ply); }}>
                        {move.color === "w" ? `${Math.ceil(move.ply / 2)}.` : `${Math.ceil(move.ply / 2)}...`} {move.san} · {classLabels[move.classification]}
                      </button>
                    </li>
                  ))}
                </ol>
                {playedMove ? <MoveComment move={playedMove} /> : <p className="text-sm">Начальная позиция. Выберите ход, чтобы увидеть оценку и комментарий.</p>}
              </div>
            </div>
          </div>
        ) : null}
      </section>
      {error ? <p className="text-sm text-[var(--clay)]">{error}</p> : null}
    </div>
  );
}

function arrowsFor(position: PositionEval | null, preview: string[] | null): BoardArrow[] {
  if (!position) return [];
  const arrows: BoardArrow[] = [];
  position.lines.slice(0, 3).forEach((line, index) => {
    const squares = squaresOf(position.fen, line.san[0]);
    if (squares) arrows.push({ ...squares, kind: index === 0 ? "best" : "reply" });
  });
  if (preview?.[0]) {
    const played = squaresOf(position.fen, preview[0]);
    if (played) arrows.push({ ...played, kind: "played" });
  }
  return arrows;
}

function MoveComment({ move }: { move: ClassifiedMove }) {
  const insight = move.insight;
  return (
    <div className="grid gap-2 text-sm leading-6">
      <p className="font-bold">{classLabels[move.classification]}</p>
      <p>{move.explanation}</p>
      {insight ? (
        <>
          {insight.reasonLabels.length > 0 ? <p>Причины: {insight.reasonLabels.join(", ")}.</p> : null}
          <p>{insight.opponentReply}</p>
          <p>{insight.better}</p>
          <p>{insight.principle}</p>
          <p>{insight.prevention}</p>
        </>
      ) : (
        <p className="muted">Подробные причины появятся после нового разбора этой партии.</p>
      )}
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
