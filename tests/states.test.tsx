import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RunsTable } from "@/components/RunsTable";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/States";
import { RUNS } from "@/lib/data";

describe("states", () => {
  it("announces loading to assistive tech", () => {
    render(<TableSkeleton />);
    expect(screen.getByRole("status", { name: /loading runs/i })).toBeInTheDocument();
  });

  it("offers a way out of the empty state", async () => {
    const onClear = vi.fn();
    render(<EmptyState onClear={onClear} />);
    await userEvent.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("shows the error and lets the user retry", async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Simulated upstream failure" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Simulated upstream failure");
    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe("RunsTable", () => {
  const props = { sort: "startedAt" as const, dir: "desc" as const, onSort: vi.fn(), onOpen: vi.fn() };

  it("marks the sorted column and opens a run when its id is clicked", async () => {
    const onOpen = vi.fn();
    render(<RunsTable {...props} onOpen={onOpen} runs={RUNS.slice(0, 3)} showTrend={false} />);
    expect(screen.getByRole("columnheader", { name: /started/i })).toHaveAttribute("aria-sort", "descending");
    await userEvent.click(screen.getByRole("button", { name: RUNS[0].id }));
    expect(onOpen).toHaveBeenCalledWith(RUNS[0].id);
  });

  it("only shows the trend column when the flag is on", () => {
    const { rerender } = render(<RunsTable {...props} runs={RUNS.slice(0, 2)} showTrend={false} />);
    expect(screen.queryByRole("columnheader", { name: /trend/i })).not.toBeInTheDocument();
    rerender(<RunsTable {...props} runs={RUNS.slice(0, 2)} showTrend />);
    expect(screen.getByRole("columnheader", { name: /trend/i })).toBeInTheDocument();
  });
});
