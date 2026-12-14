import { formatDate, formatDuration, formatScore } from "@/lib/format";
import type { Run, RunsQuery, SortKey } from "@/lib/types";
import { Sparkline } from "./Sparkline";
import { StatusBadge } from "./StatusBadge";

type Props = {
  runs: Run[];
  sort: RunsQuery["sort"];
  dir: RunsQuery["dir"];
  onSort: (key: SortKey) => void;
  onOpen: (id: string) => void;
  showTrend: boolean;
};

function SortHeader({ label, sortKey, active, dir, onSort }: { label: string; sortKey: SortKey; active: boolean; dir: Props["dir"]; onSort: (key: SortKey) => void }) {
  return (
    <th scope="col" aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-2 text-left font-medium">
      <button type="button" onClick={() => onSort(sortKey)} className="inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-sky-600">
        {label}
        <span aria-hidden="true" className="text-slate-500">{active ? (dir === "asc" ? "▲" : "▼") : ""}</span>
      </button>
    </th>
  );
}

export function RunsTable({ runs, sort, dir, onSort, onOpen, showTrend }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-sm">
        <caption className="sr-only">Evaluation runs. Select a row to see its step timeline.</caption>
        <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <tr>
            <th scope="col" className="px-4 py-2 text-left font-medium">Run</th>
            <th scope="col" className="px-4 py-2 text-left font-medium">Benchmark</th>
            <th scope="col" className="px-4 py-2 text-left font-medium">Status</th>
            <SortHeader label="Score" sortKey="score" active={sort === "score"} dir={dir} onSort={onSort} />
            {showTrend && <th scope="col" className="px-4 py-2 text-left font-medium">Trend</th>}
            <SortHeader label="Duration" sortKey="durationMs" active={sort === "durationMs"} dir={dir} onSort={onSort} />
            <SortHeader label="Started" sortKey="startedAt" active={sort === "startedAt"} dir={dir} onSort={onSort} />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {runs.map((run) => (
            <tr key={run.id} className="hover:bg-slate-50 dark:hover:bg-slate-900">
              <td className="px-4 py-2">
                <button type="button" onClick={() => onOpen(run.id)} className="font-mono text-sky-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-sky-600 dark:text-sky-300">
                  {run.id}
                </button>
                <div className="text-xs text-slate-600 dark:text-slate-400">{run.model}</div>
              </td>
              <td className="px-4 py-2">{run.benchmark}</td>
              <td className="px-4 py-2"><StatusBadge status={run.status} /></td>
              <td className="px-4 py-2 tabular-nums">{formatScore(run.score)}</td>
              {showTrend && <td className="px-4 py-2"><Sparkline values={run.trend} /></td>}
              <td className="px-4 py-2 tabular-nums">{formatDuration(run.durationMs)}</td>
              <td className="px-4 py-2 whitespace-nowrap">{formatDate(run.startedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
