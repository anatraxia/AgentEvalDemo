import type { RunStatus } from "@/lib/types";

const STYLES: Record<RunStatus, string> = {
  passed: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  failed: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
  running: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  queued: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
};

// Status is conveyed by the text label as well as colour, so it does not rely on colour alone.
export function StatusBadge({ status }: { status: RunStatus }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STYLES[status]}`}>{status}</span>;
}
