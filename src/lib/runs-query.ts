import type { Run, RunsPage, RunsQuery, RunStatus, RunsSummary } from "./types";

const STATUSES: RunStatus[] = ["passed", "failed", "running", "queued"];

export function summarise(runs: Run[]): RunsSummary {
  const byStatus = { passed: 0, failed: 0, running: 0, queued: 0 } satisfies Record<RunStatus, number>;
  let scoreSum = 0;
  let scored = 0;
  for (const run of runs) {
    byStatus[run.status] += 1;
    if (run.score !== null) {
      scoreSum += run.score;
      scored += 1;
    }
  }
  const finished = byStatus.passed + byStatus.failed;
  return {
    total: runs.length,
    passRate: finished === 0 ? null : byStatus.passed / finished,
    avgScore: scored === 0 ? null : scoreSum / scored,
    byStatus,
  };
}

/** Pure filter, sort and paginate. Shared by the API route and the tests. */
export function queryRuns(all: Run[], query: RunsQuery): RunsPage {
  const needle = query.q.trim().toLowerCase();
  const filtered = all.filter((run) => {
    if (query.status !== "all" && run.status !== query.status) return false;
    if (query.benchmark !== "all" && run.benchmark !== query.benchmark) return false;
    if (needle && !`${run.id} ${run.model} ${run.benchmark}`.toLowerCase().includes(needle)) return false;
    return true;
  });

  const direction = query.dir === "asc" ? 1 : -1;
  const sorted = [...filtered].sort((a, b) => {
    // Unfinished runs have no score: always sort them last.
    if (query.sort === "score") {
      if (a.score === null && b.score === null) return 0;
      if (a.score === null) return 1;
      if (b.score === null) return -1;
      return (a.score - b.score) * direction;
    }
    if (query.sort === "durationMs") return (a.durationMs - b.durationMs) * direction;
    return (Date.parse(a.startedAt) - Date.parse(b.startedAt)) * direction;
  });

  const pageSize = Math.min(Math.max(query.pageSize, 1), 50);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = Math.min(Math.max(query.page, 1), pages);
  return {
    items: sorted.slice((page - 1) * pageSize, page * pageSize),
    total: sorted.length,
    page,
    pageSize,
    summary: summarise(filtered),
  };
}

export function parseQuery(params: URLSearchParams, defaults: RunsQuery): RunsQuery {
  const status = params.get("status");
  const sort = params.get("sort");
  const dir = params.get("dir");
  const page = Number(params.get("page"));
  return {
    q: params.get("q") ?? defaults.q,
    status: status && (status === "all" || STATUSES.includes(status as RunStatus)) ? (status as RunsQuery["status"]) : defaults.status,
    benchmark: params.get("benchmark") ?? defaults.benchmark,
    sort: sort === "score" || sort === "durationMs" || sort === "startedAt" ? sort : defaults.sort,
    dir: dir === "asc" || dir === "desc" ? dir : defaults.dir,
    page: Number.isInteger(page) && page > 0 ? page : defaults.page,
    pageSize: defaults.pageSize,
  };
}
