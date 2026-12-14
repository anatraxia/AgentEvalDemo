export type RunStatus = "passed" | "failed" | "running" | "queued";

export type Run = {
  id: string;
  benchmark: string;
  model: string;
  status: RunStatus;
  /** 0 to 1. Null while the run has not finished. */
  score: number | null;
  durationMs: number;
  startedAt: string;
  steps: number;
  trend: number[];
};

export type RunStep = {
  index: number;
  action: string;
  ok: boolean;
  latencyMs: number;
};

export type RunDetail = Run & { timeline: RunStep[] };

export type SortKey = "startedAt" | "score" | "durationMs";

export type RunsQuery = {
  q: string;
  status: RunStatus | "all";
  benchmark: string | "all";
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
  pageSize: number;
};

export type RunsSummary = {
  total: number;
  passRate: number | null;
  avgScore: number | null;
  byStatus: Record<RunStatus, number>;
};

export type RunsPage = {
  items: Run[];
  total: number;
  page: number;
  pageSize: number;
  summary: RunsSummary;
};

export const DEFAULT_QUERY: RunsQuery = {
  q: "",
  status: "all",
  benchmark: "all",
  sort: "startedAt",
  dir: "desc",
  page: 1,
  pageSize: 10,
};
