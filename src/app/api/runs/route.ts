import { NextResponse } from "next/server";
import { RUNS } from "@/lib/data";
import { parseQuery, queryRuns } from "@/lib/runs-query";
import { DEFAULT_QUERY } from "@/lib/types";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  // Simulated latency so loading states are visible.
  await sleep(350 + Math.random() * 450);

  if (searchParams.get("fail") === "1") {
    return NextResponse.json({ message: "Simulated upstream failure" }, { status: 503 });
  }

  const query = parseQuery(searchParams, DEFAULT_QUERY);
  return NextResponse.json(queryRuns(RUNS, query));
}
