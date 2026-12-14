"use client";

import { useEffect, useState } from "react";
import { BENCHMARKS } from "@/lib/data";
import type { RunsQuery } from "@/lib/types";

type Props = {
  query: RunsQuery;
  onChange: (patch: Partial<RunsQuery>) => void;
  simulateFailure: boolean;
  onToggleFailure: (value: boolean) => void;
};

const field = "rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-600 dark:border-slate-700";

export function Filters({ query, onChange, simulateFailure, onToggleFailure }: Props) {
  const [text, setText] = useState(query.q);
  const [seenQ, setSeenQ] = useState(query.q);
  const [committed, setCommitted] = useState(query.q);

  // If the URL changes from outside (back button, "clear filters"), pull it into the box.
  // Adjusting state while rendering is the recommended pattern here, instead of an effect.
  if (query.q !== seenQ) {
    setSeenQ(query.q);
    if (query.q !== committed) {
      setText(query.q);
      setCommitted(query.q);
    }
  }

  // Debounce typing so every keystroke does not hit the API.
  useEffect(() => {
    if (text === committed) return;
    const timer = setTimeout(() => {
      setCommitted(text);
      onChange({ q: text, page: 1 });
    }, 300);
    return () => clearTimeout(timer);
  }, [text, committed, onChange]);

  return (
    <form role="search" aria-label="Filter runs" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-xs font-medium">
        Search
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Run id, model or benchmark" className={`${field} w-56`} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium">
        Status
        <select value={query.status} onChange={(e) => onChange({ status: e.target.value as RunsQuery["status"], page: 1 })} className={field}>
          {["all", "passed", "failed", "running", "queued"].map((s) => (
            <option key={s} value={s}>{s === "all" ? "All statuses" : s}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium">
        Benchmark
        <select value={query.benchmark} onChange={(e) => onChange({ benchmark: e.target.value, page: 1 })} className={field}>
          <option value="all">All benchmarks</option>
          {BENCHMARKS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </label>
      <label className="ml-auto flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
        <input type="checkbox" checked={simulateFailure} onChange={(e) => onToggleFailure(e.target.checked)} />
        Simulate API failure
      </label>
    </form>
  );
}
