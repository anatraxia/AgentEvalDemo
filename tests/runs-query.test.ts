import { describe, expect, it } from "vitest";
import { RUNS } from "@/lib/data";
import { parseQuery, queryRuns, summarise } from "@/lib/runs-query";
import { DEFAULT_QUERY } from "@/lib/types";

describe("queryRuns", () => {
  it("filters by status and benchmark", () => {
    const page = queryRuns(RUNS, { ...DEFAULT_QUERY, status: "failed", benchmark: "tool-use", pageSize: 50 });
    expect(page.items.length).toBeGreaterThan(0);
    expect(page.items.every((r) => r.status === "failed" && r.benchmark === "tool-use")).toBe(true);
  });

  it("searches id, model and benchmark case-insensitively", () => {
    const page = queryRuns(RUNS, { ...DEFAULT_QUERY, q: "RUN_0007" });
    expect(page.items.map((r) => r.id)).toEqual(["run_0007"]);
  });

  it("returns an empty page, not an error, when nothing matches", () => {
    const page = queryRuns(RUNS, { ...DEFAULT_QUERY, q: "no-such-run" });
    expect(page.items).toEqual([]);
    expect(page.total).toBe(0);
    expect(page.summary.passRate).toBeNull();
  });

  it("sorts unfinished runs (no score) last in both directions", () => {
    for (const dir of ["asc", "desc"] as const) {
      // Page through the whole list, since the page size is capped.
      const first = queryRuns(RUNS, { ...DEFAULT_QUERY, sort: "score", dir, pageSize: 50 });
      const pages = Math.ceil(first.total / first.pageSize);
      const scores = Array.from({ length: pages }, (_, i) =>
        queryRuns(RUNS, { ...DEFAULT_QUERY, sort: "score", dir, pageSize: 50, page: i + 1 }).items.map((r) => r.score),
      ).flat();
      const firstNull = scores.indexOf(null);
      expect(firstNull).toBeGreaterThan(-1);
      expect(scores.slice(firstNull).every((s) => s === null)).toBe(true);
    }
  });

  it("clamps an out-of-range page to the last page", () => {
    const page = queryRuns(RUNS, { ...DEFAULT_QUERY, page: 9999 });
    expect(page.page).toBe(Math.ceil(RUNS.length / DEFAULT_QUERY.pageSize));
    expect(page.items.length).toBeGreaterThan(0);
  });
});

describe("summarise", () => {
  it("counts every status and computes the pass rate over finished runs only", () => {
    const s = summarise(RUNS);
    expect(s.byStatus.passed + s.byStatus.failed + s.byStatus.running + s.byStatus.queued).toBe(RUNS.length);
    expect(s.passRate).toBeCloseTo(s.byStatus.passed / (s.byStatus.passed + s.byStatus.failed));
  });
});

describe("parseQuery", () => {
  it("ignores invalid values and falls back to defaults", () => {
    const q = parseQuery(new URLSearchParams("status=bogus&sort=nope&dir=up&page=-3"), DEFAULT_QUERY);
    expect(q).toEqual(DEFAULT_QUERY);
  });
});
