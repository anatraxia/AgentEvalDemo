"use client";

import { useEffect, useRef } from "react";
import { useRunDetail } from "@/hooks/useRuns";
import { formatDate, formatDuration, formatScore } from "@/lib/format";
import { StatusBadge } from "./StatusBadge";

export function RunDrawer({ runId, onClose }: { runId: string; onClose: () => void }) {
  const { data, isPending, error, refetch } = useRunDetail(runId);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Move focus into the dialog, close on Escape, and hand focus back to the page when it closes.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-10 flex justify-end bg-black/40" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-labelledby="drawer-title" onClick={(e) => e.stopPropagation()}
        className="h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-xl dark:bg-slate-950 motion-safe:animate-[slide-in_180ms_ease-out]">
        <div className="flex items-start justify-between gap-4">
          <h2 id="drawer-title" className="font-mono text-lg font-semibold">{runId}</h2>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-md border border-slate-300 px-2 py-1 text-sm focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700">Close</button>
        </div>

        {isPending && <p role="status" className="mt-6 text-sm text-slate-600 dark:text-slate-400">Loading timeline…</p>}
        {error && (
          <div role="alert" className="mt-6 text-sm">
            <p className="text-red-800 dark:text-red-300">{error.message}</p>
            <button type="button" onClick={() => refetch()} className="mt-2 underline">Try again</button>
          </div>
        )}
        {data && (
          <>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-slate-600 dark:text-slate-400">Status</dt><dd><StatusBadge status={data.status} /></dd></div>
              <div><dt className="text-xs text-slate-600 dark:text-slate-400">Score</dt><dd>{formatScore(data.score)}</dd></div>
              <div><dt className="text-xs text-slate-600 dark:text-slate-400">Model</dt><dd>{data.model}</dd></div>
              <div><dt className="text-xs text-slate-600 dark:text-slate-400">Duration</dt><dd>{formatDuration(data.durationMs)}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-slate-600 dark:text-slate-400">Started</dt><dd>{formatDate(data.startedAt)}</dd></div>
            </dl>
            <h3 className="mt-6 text-sm font-semibold">Step timeline</h3>
            <ol className="mt-2 space-y-1 text-sm">
              {data.timeline.map((step) => (
                <li key={step.index} className="flex items-center justify-between rounded border border-slate-200 px-3 py-1.5 dark:border-slate-800">
                  <span><span className="mr-2 tabular-nums text-slate-500">{step.index}.</span>{step.action}</span>
                  <span className={step.ok ? "text-slate-600 dark:text-slate-400" : "font-medium text-red-800 dark:text-red-300"}>
                    {step.ok ? `${step.latencyMs} ms` : "failed"}
                  </span>
                </li>
              ))}
            </ol>
          </>
        )}
      </aside>
    </div>
  );
}
