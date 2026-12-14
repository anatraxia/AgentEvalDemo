import { Suspense } from "react";
import { TableSkeleton } from "@/components/States";
import { RunsView } from "./RunsView";

export default function Home() {
  // useSearchParams needs a Suspense boundary in the App Router.
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl p-8"><TableSkeleton /></div>}>
      <RunsView />
    </Suspense>
  );
}
