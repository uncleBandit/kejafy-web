"use client";

import Link from "next/link";
import { ArrowRight, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { useFeaturedListings, useLatestListings } from "@/hooks/use-listings";
import { errorMessage } from "@/services/api";
import { PropertyGrid } from "./property-card";

/** Homepage strip: featured listings, falling back to the newest when none are featured. */
export function FeaturedListings() {
  const featured = useFeaturedListings(8);
  const latest = useLatestListings(8);

  const useFeatured = (featured.data?.content.length ?? 0) > 0;
  const source = useFeatured ? featured : latest;
  const loading = featured.isPending || (!useFeatured && latest.isPending);

  return (
    <section className="container-page py-20">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">
            {useFeatured ? "Featured" : "Just listed"}
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {useFeatured ? "Hand-picked homes this week" : "Fresh on Kejafy"}
          </h2>
        </div>
        <Button variant="outline" asChild>
          <Link href="/properties">
            Explore all properties <ArrowRight />
          </Link>
        </Button>
      </div>

      {featured.isError && latest.isError ? (
        <ErrorState message={errorMessage(latest.error)} onRetry={() => latest.refetch()} />
      ) : !loading && (source.data?.content.length ?? 0) === 0 ? (
        <EmptyState
          icon={Building}
          title="No properties listed yet"
          description="New listings appear here as soon as they pass review."
        />
      ) : (
        <PropertyGrid listings={source.data?.content} loading={loading} />
      )}
    </section>
  );
}
