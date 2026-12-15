import { api } from "../api";
import { createInstantBackend } from "./instantDemo";
import type { AppState, ChatResponse, Turn } from "../types";
import type { FoodEntryOut } from "./foodlog";
import { loadSettings } from "./settings";

export interface Started {
  state: AppState;
  turns: Turn[];
  /** Which engine served this session: the full Python agent, or the instant demo. */
  mode?: "pyodide" | "instant";
}

export interface Backend {
  kind: "server" | "browser";
  start(onProgress: (text: string) => void): Promise<Started>;
  describe(): Promise<{ provider: string; model: string }>;
  chat(message: string, intake?: FoodEntryOut[]): Promise<ChatResponse>;
  reset(): Promise<Started>;
}

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// ---------- FastAPI server ----------

const SESSION_KEY = "fitbasket.session";

function serverBackend(): Backend {
  let sessionId = "";
  const begin = (s: { session_id: string; state: AppState }): Started => {
    sessionId = s.session_id;
    store(SESSION_KEY, sessionId);
    return { state: s.state, turns: [] };
  };
  return {
    kind: "server",
    async start() {
      const saved = read(SESSION_KEY);
      const s = saved ? await api.getSession(saved).catch(() => api.newSession()) : await api.newSession();
      return begin(s);
    },
    describe: () => api.health(),
    chat: (message, intake) => api.chat(sessionId, message, intake),
    reset: async () => begin(await api.newSession()),
  };
}

// ---------- Python in the browser (GitHub Pages) ----------

const SAVED_KEY = "fitbasket.saved";

function pyodideBackend(): Backend {
  const worker = new Worker(new URL("./pyWorker.ts", import.meta.url), { type: "module" });
  const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  let nextId = 1;
  let onProgress: (text: string) => void = () => {};

  worker.onmessage = (event: MessageEvent) => {
    const msg = event.data;
    if (msg.type === "progress") return onProgress(msg.text);
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    if (msg.error) p.reject(new Error(msg.error));
    else p.resolve(msg.result);
  };

  const call = <T,>(method: string, ...args: unknown[]) =>
    new Promise<T>((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
      worker.postMessage({ id, method, args });
    });

  const persist = (saved: unknown) => store(SAVED_KEY, JSON.stringify(saved));

  return {
    kind: "browser",
    start(progress) {
      onProgress = progress;
      return call<Started>("init", read(SAVED_KEY));
    },
    describe: () => call("describe", loadSettings()),
    async chat(message, intake) {
      const res = await call<ChatResponse & { saved?: unknown; error?: string }>(
        "chat",
        message,
        loadSettings(),
        intake ?? [],
      );
      if (res.error) throw new Error(res.error);
      persist(res.saved);
      return res;
    },
    async reset() {
      const res = await call<Started & { saved: unknown }>("reset");
      persist(res.saved);
      return res;
    },
  };
}

export const RUNTIME: "server" | "browser" = import.meta.env.VITE_RUNTIME === "browser" ? "browser" : "server";

// The full agent runs the real Python package in the browser with Pyodide, which
// means downloading the runtime on first visit. That download can fail — a slow
// network, a blocked CDN, or a bad module fetch ("Failed to fetch dynamically
// imported module … pyodide.mjs") used to leave visitors on a dead error screen.
// Now the page falls back to the instant demo instead: a deterministic agent over
// the same recipes, products and workouts, clearly labelled in the UI. Nothing is
// ever half-loaded with no way forward.
const PYODIDE_TIMEOUT_MS = 20000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_resolve, reject) => setTimeout(() => reject(new Error(label)), ms)),
  ]);
}

export function createBackend(): Backend {
  if (RUNTIME !== "browser") return serverBackend();
  const pyodide = pyodideBackend();
  const instant = createInstantBackend();
  let active: Backend = pyodide;
  let mode: "pyodide" | "instant" = "pyodide";

  return {
    kind: "browser",
    async start(progress) {
      try {
        const s = await withTimeout(
          pyodide.start(progress),
          PYODIDE_TIMEOUT_MS,
          "The full Python agent took too long to start.",
        );
        active = pyodide;
        mode = "pyodide";
        return { ...s, mode };
      } catch {
        progress("Starting the instant demo instead");
        const s = await instant.start(progress);
        active = instant;
        mode = "instant";
        return { ...s, mode };
      }
    },
    describe: () => active.describe(),
    chat: (message, intake) => active.chat(message, intake),
    async reset() {
      const s = await active.reset();
      return { ...s, mode };
    },
  };
}
