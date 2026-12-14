"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { RunDetail, RunsPage, RunsQuery } from "@/lib/types";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string };
    throw new ApiError(body.message ?? `Request failed (${response.status})`, response.status);
  }
  return (await response.json()) as T;
}

export function toSearch(query: RunsQuery, simulateFailure: boolean): string {
  const params = new URLSearchParams({
    q: query.q,
    status: query.status,
    benchmark: query.benchmark,
    sort: query.sort,
    dir: query.dir,
    page: String(query.page),
    pageSize: String(query.pageSize),
  });
  if (simulateFailure) params.set("fail", "1");
  return params.toString();
}

export function useRuns(query: RunsQuery, simulateFailure: boolean) {
  return useQuery({
    queryKey: ["runs", query, simulateFailure],
    queryFn: ({ signal }) => getJson<RunsPage>(`/api/runs?${toSearch(query, simulateFailure)}`, signal),
    // Keep the old rows on screen while a new page or filter loads, instead of flashing a skeleton.
    placeholderData: keepPreviousData,
    retry: false,
  });
}

export function useRunDetail(id: string | null) {
  return useQuery({
    queryKey: ["run", id],
    queryFn: ({ signal }) => getJson<RunDetail>(`/api/runs/${id}`, signal),
    enabled: id !== null,
    retry: false,
  });
}
