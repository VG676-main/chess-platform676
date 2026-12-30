import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

export type EngineLine = {
  multipv: number;
  depth: number;
  scoreCp: number | null;
  mate: number | null;
  pv: string[];
};

export type SearchResult = {
  bestmove: string | null;
  ponder: string | null;
  lines: EngineLine[];
};

export type SearchRequest = {
  fen: string;
  skill: number;
  limitStrength: boolean;
  uciElo: number | null;
  depth: number;
  movetimeMs: number;
  multiPv: number;
};

type Launch = { command: string; args: string[] };

function wasmScript(): string | null {
  const script = path.join(
    process.cwd(),
    "node_modules",
    "stockfish",
    "bin",
    "stockfish-19-single.js",
  );
  return existsSync(script) ? script : null;
}

export function resolveEngineLaunch(): Launch {
  const override = process.env.STOCKFISH_PATH?.trim();
  if (override && existsSync(override)) {
    return override.endsWith(".js")
      ? { command: process.execPath, args: [override] }
      : { command: override, args: [] };
  }

  const wasm = wasmScript();
  if (wasm) return { command: process.execPath, args: [wasm] };

  const native = [
    path.join(process.cwd(), "tools", "stockfish", "stockfish.exe"),
    path.join(process.cwd(), "tools", "stockfish", "stockfish"),
    "/usr/games/stockfish",
    "/usr/bin/stockfish",
  ];
  for (const candidate of native) {
    if (existsSync(candidate)) return { command: candidate, args: [] };
  }

  throw new Error("Шахматный движок Stockfish не найден. Бот не может ходить случайными ходами.");
}

export function lineScore(line: EngineLine): number {
  if (line.mate != null) {
    return line.mate > 0 ? 100000 - line.mate : -100000 - line.mate;
  }
  return line.scoreCp ?? 0;
}

function parseInfo(line: string): EngineLine | null {
  if (!line.startsWith("info ") || !line.includes(" pv ")) return null;
  const depth = Number(line.match(/\bdepth (\d+)/)?.[1] ?? "0");
  const multipv = Number(line.match(/\bmultipv (\d+)/)?.[1] ?? "1");
  const mateText = line.match(/\bscore mate (-?\d+)/)?.[1];
  const cpText = line.match(/\bscore cp (-?\d+)/)?.[1];
  const pv = line.split(" pv ")[1]?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (pv.length === 0) return null;
  return {
    multipv,
    depth,
    scoreCp: cpText ? Number(cpText) : null,
    mate: mateText ? Number(mateText) : null,
    pv,
  };
}

export class StockfishEngine {
  private child: ChildProcessWithoutNullStreams | null = null;
  private buffer = "";
  private queue: Promise<unknown> = Promise.resolve();
  private ready: Promise<void> | null = null;
  private listeners = new Set<(line: string) => void>();

  async search(request: SearchRequest): Promise<SearchResult> {
    const run = this.queue.then(() => this.searchNow(request));
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  async dispose() {
    const child = this.child;
    this.child = null;
    this.ready = null;
    if (!child) return;
    child.stdin.write("quit\n");
    child.kill();
  }

  private async ensureReady() {
    if (this.child && this.ready) {
      await this.ready;
      return;
    }
    const launch = resolveEngineLaunch();
    const child = spawn(launch.command, launch.args, {
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });
    this.child = child;
    this.buffer = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => this.onData(chunk));
    child.on("exit", () => {
      if (this.child === child) {
        this.child = null;
        this.ready = null;
      }
    });

    this.ready = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Stockfish не ответил на uci.")), 20000);
      const onLine = (line: string) => {
        if (line === "uciok") {
          clearTimeout(timer);
          this.listeners.delete(onLine);
          resolve();
        }
      };
      this.listeners.add(onLine);
      child.once("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });
      child.stdin.write("uci\n");
    });

    await this.ready;
    await this.commandUntil("isready", "readyok", 15000);
  }

  private onData(chunk: string) {
    this.buffer += chunk;
    let index = this.buffer.indexOf("\n");
    while (index >= 0) {
      const line = this.buffer.slice(0, index).replace(/\r$/, "");
      this.buffer = this.buffer.slice(index + 1);
      if (line) {
        for (const listener of this.listeners) listener(line);
      }
      index = this.buffer.indexOf("\n");
    }
  }

  private commandUntil(command: string, done: string, timeoutMs: number) {
    const child = this.child;
    if (!child) return Promise.reject(new Error("Stockfish не запущен."));
    return new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.listeners.delete(onLine);
        reject(new Error("Stockfish не ответил вовремя."));
      }, timeoutMs);
      const onLine = (line: string) => {
        if (line === done) {
          clearTimeout(timer);
          this.listeners.delete(onLine);
          resolve();
        }
      };
      this.listeners.add(onLine);
      child.stdin.write(`${command}\n`);
    });
  }

  private async searchNow(request: SearchRequest): Promise<SearchResult> {
    await this.ensureReady();
    const child = this.child;
    if (!child) throw new Error("Stockfish не запущен.");

    const skill = Math.max(0, Math.min(20, Math.round(request.skill)));
    const multiPv = Math.max(1, Math.min(12, Math.round(request.multiPv)));
    child.stdin.write(`setoption name Skill Level value ${skill}\n`);
    child.stdin.write(`setoption name MultiPV value ${multiPv}\n`);
    if (request.limitStrength && request.uciElo != null) {
      const elo = Math.max(1320, Math.min(3190, Math.round(request.uciElo)));
      child.stdin.write("setoption name UCI_LimitStrength value true\n");
      child.stdin.write(`setoption name UCI_Elo value ${elo}\n`);
    } else {
      child.stdin.write("setoption name UCI_LimitStrength value false\n");
    }
    await this.commandUntil("isready", "readyok", 15000);

    const lines = new Map<number, EngineLine>();
    const timeoutMs = Math.max(4000, request.movetimeMs + 8000);

    return new Promise<SearchResult>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.listeners.delete(onLine);
        child.stdin.write("stop\n");
        reject(new Error("Поиск Stockfish превысил время ожидания."));
      }, timeoutMs);

      const onLine = (line: string) => {
        const parsed = parseInfo(line);
        if (parsed) {
          const previous = lines.get(parsed.multipv);
          if (!previous || parsed.depth >= previous.depth) lines.set(parsed.multipv, parsed);
        }
        if (line.startsWith("bestmove ")) {
          clearTimeout(timer);
          this.listeners.delete(onLine);
          const parts = line.split(/\s+/);
          const best = parts[1] && parts[1] !== "(none)" ? parts[1] : null;
          const ponder = parts[2] === "ponder" ? parts[3] ?? null : null;
          resolve({
            bestmove: best,
            ponder,
            lines: [...lines.values()].sort((a, b) => a.multipv - b.multipv),
          });
        }
      };

      this.listeners.add(onLine);
      child.stdin.write(`position fen ${request.fen}\n`);
      child.stdin.write(`go depth ${request.depth} movetime ${request.movetimeMs}\n`);
    });
  }
}

const globalEngine = globalThis as unknown as { kaissaEngine?: StockfishEngine };

export function getEngine(): StockfishEngine {
  if (!globalEngine.kaissaEngine) globalEngine.kaissaEngine = new StockfishEngine();
  return globalEngine.kaissaEngine;
}

export function createEngine(): StockfishEngine {
  return new StockfishEngine();
}

export async function searchPosition(request: SearchRequest): Promise<SearchResult> {
  return getEngine().search(request);
}

export async function disposeEngine() {
  if (globalEngine.kaissaEngine) {
    await globalEngine.kaissaEngine.dispose();
    globalEngine.kaissaEngine = undefined;
  }
}
