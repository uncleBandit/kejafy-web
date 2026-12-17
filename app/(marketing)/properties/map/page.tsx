import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { MapView } from "@/components/property/map-view";

export const metadata: Metadata = {
  title: "Map view",
  description: "Explore Kejafy properties on the map.",
};

export default function MapPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[calc(100dvh-4rem)] rounded-none" />}>
      <MapView />
    </Suspense>
  );
}
