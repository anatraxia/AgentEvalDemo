import { NextResponse } from "next/server";
import { getRunDetail } from "@/lib/data";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await sleep(250 + Math.random() * 300);
  const run = getRunDetail(id);
  if (!run) return NextResponse.json({ message: `Run ${id} not found` }, { status: 404 });
  return NextResponse.json(run);
}
