"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Filters } from "@/components/Filters";
import { Pagination } from "@/components/Pagination";
import { RunDrawer } from "@/components/RunDrawer";
import { RunsTable } from "@/components/RunsTable";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/States";
import { SummaryCards } from "@/components/SummaryCards";
import { useRuns } from "@/hooks/useRuns";
import { isFlagOn } from "@/lib/flags";
import { parseQuery } from "@/lib/runs-query";
import { DEFAULT_QUERY, type RunsQuery, type SortKey } from "@/lib/types";

export function RunsView() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [openId, setOpenId] = useState<string | null>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);

  // The URL is the source of truth for filters, so views can be shared and the back button works.
  const query = useMemo(() => parseQuery(new URLSearchParams(search.toString()), DEFAULT_QUERY), [search]);
  const showTrend = isFlagOn("trend", search);

  const update = useCallback(
    (patch: Partial<RunsQuery>) => {
      const next = new URLSearchParams(search.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined || value === DEFAULT_QUERY[key as keyof RunsQuery] || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, search],
  );

  // Clearing filters keeps ?flags=..., which is a review setting rather than a filter.
  const clear = useCallback(() => {
    const flags = search.get("flags");
    router.replace(flags ? `${pathname}?flags=${encodeURIComponent(flags)}` : pathname, { scroll: false });
  }, [router, pathname, search]);
  const closeDrawer = useCallback(() => setOpenId(null), []);

  const onSort = (key: SortKey) => {
    const dir = query.sort === key && query.dir === "desc" ? "asc" : "desc";
    update({ sort: key, dir, page: 1 });
  };

  const { data, error, isPending, isFetching, refetch } = useRuns(query, simulateFailure);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8">
      <header>
        <h1 className="text-2xl font-semibold">Agent evaluation runs</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          A demo of a data-heavy tool: server-filtered table, URL-driven state, and every loading, empty and error state handled.
        </p>
      </header>

      <SummaryCards summary={data?.summary} />
      <Filters query={query} onChange={update} simulateFailure={simulateFailure} onToggleFailure={setSimulateFailure} />

      <section aria-busy={isFetching} className="rounded-lg border border-slate-200 dark:border-slate-800">
        {isPending ? (
          <TableSkeleton />
        ) : error ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : data.items.length === 0 ? (
          <EmptyState onClear={clear} />
        ) : (
          <div className={isFetching ? "opacity-60 transition-opacity motion-reduce:transition-none" : ""}>
            <RunsTable runs={data.items} sort={query.sort} dir={query.dir} onSort={onSort} onOpen={setOpenId} showTrend={showTrend} />
            <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={(page) => update({ page })} />
          </div>
        )}
      </section>

      {openId && <RunDrawer runId={openId} onClose={closeDrawer} />}
    </main>
  );
}
