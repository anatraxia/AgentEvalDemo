import { formatScore } from "@/lib/format";
import type { RunsSummary } from "@/lib/types";

export function SummaryCards({ summary }: { summary: RunsSummary | undefined }) {
  const items = [
    { label: "Runs", value: summary ? String(summary.total) : "–" },
    { label: "Pass rate", value: summary ? (summary.passRate === null ? "n/a" : `${Math.round(summary.passRate * 100)}%`) : "–" },
    { label: "Average score", value: summary ? formatScore(summary.avgScore) : "–" },
    { label: "In progress", value: summary ? String(summary.byStatus.running + summary.byStatus.queued) : "–" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
          <dt className="text-xs uppercase tracking-wide text-slate-600 dark:text-slate-400">{item.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
