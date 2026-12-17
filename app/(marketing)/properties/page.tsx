import { Suspense } from "react";
import type { Metadata } from "next";
import { ExploreView } from "@/components/property/explore-view";
import { PropertyGrid } from "@/components/property/property-card";

export const metadata: Metadata = {
  title: "Explore properties",
  description: "Browse verified homes, apartments, land and commercial property for rent and sale across Kenya.",
};

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-10">
          <div className="mb-8 h-20" />
          <PropertyGrid loading />
        </div>
      }
    >
      <ExploreView />
    </Suspense>
  );
}
