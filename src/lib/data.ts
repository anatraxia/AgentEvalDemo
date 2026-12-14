import type { Run, RunDetail, RunStatus, RunStep } from "./types";

export const BENCHMARKS = ["web-navigation", "code-repair", "form-filling", "tool-use"] as const;
const MODELS = ["agent-alpha", "agent-beta", "agent-gamma"] as const;
const ACTIONS = ["open_page", "click", "type", "read_file", "run_tests", "call_tool", "submit", "verify"];

/** Small deterministic PRNG so the demo data is stable between requests. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE_TIME = Date.UTC(2026, 11, 1, 0, 0, 0);

function build(): Run[] {
  const rand = mulberry32(42);
  return Array.from({ length: 120 }, (_, i) => {
    const r = rand();
    const status: RunStatus =
      r < 0.55 ? "passed" : r < 0.8 ? "failed" : r < 0.92 ? "running" : "queued";
    const finished = status === "passed" || status === "failed";
    const base = status === "passed" ? 0.7 : 0.25;
    const score = finished ? Math.min(1, Math.round((base + rand() * 0.3) * 100) / 100) : null;
    return {
      id: `run_${String(i + 1).padStart(4, "0")}`,
      benchmark: BENCHMARKS[Math.floor(rand() * BENCHMARKS.length)],
      model: MODELS[Math.floor(rand() * MODELS.length)],
      status,
      score,
      durationMs: Math.round(20_000 + rand() * 280_000),
      startedAt: new Date(BASE_TIME + i * 3_600_000 * 3 + Math.floor(rand() * 3_000_000)).toISOString(),
      steps: 6 + Math.floor(rand() * 20),
      trend: Array.from({ length: 8 }, () => Math.round(rand() * 100) / 100),
    };
  });
}

export const RUNS: Run[] = build();

export function getRunDetail(id: string): RunDetail | undefined {
  const run = RUNS.find((r) => r.id === id);
  if (!run) return undefined;
  const rand = mulberry32(Number(id.replace(/\D/g, "")) + 7);
  const timeline: RunStep[] = Array.from({ length: run.steps }, (_, index) => ({
    index: index + 1,
    action: ACTIONS[Math.floor(rand() * ACTIONS.length)],
    ok: run.status === "failed" && index === run.steps - 1 ? false : rand() > 0.06,
    latencyMs: Math.round(80 + rand() * 1800),
  }));
  return { ...run, timeline };
}
