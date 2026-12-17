import { Suspense } from "react";
import type { Metadata } from "next";
import { AgentListings } from "@/components/dashboard/agent-listings";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "My listings" };

export default function AgentPropertiesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
      <AgentListings />
    </Suspense>
  );
}
