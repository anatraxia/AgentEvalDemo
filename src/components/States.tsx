export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite" aria-label="Loading runs" className="divide-y divide-slate-200 dark:divide-slate-800">
      <span className="sr-only">Loading runs…</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
          <div className="h-4 flex-1 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
          <div className="h-4 w-16 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="px-4 py-12 text-center">
      <h3 className="text-base font-semibold">No runs match these filters</h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Try a different status or benchmark, or clear the search.</p>
      <button type="button" onClick={onClear} className="mt-4 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:hover:bg-slate-800">
        Clear filters
      </button>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="px-4 py-12 text-center">
      <h3 className="text-base font-semibold text-red-800 dark:text-red-300">Could not load runs</h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{message}</p>
      <button type="button" onClick={onRetry} className="mt-4 rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300">
        Try again
      </button>
    </div>
  );
}
