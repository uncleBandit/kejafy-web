"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Map as MapIcon, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { filterFromParams, hasActiveFilters, useListingSearch } from "@/hooks/use-listings";
import { useAuth, useSignIn } from "@/hooks/use-auth";
import { PROPERTY_TYPE_LABELS, PURPOSE_LABELS } from "@/lib/format";
import { errorMessage } from "@/services/api";
import type { ListingPurpose, PropertyType } from "@/types";
import { PropertyGrid } from "./property-card";
import { SearchFilters, SortSelect } from "./search-filters";

function headline(params: URLSearchParams) {
  const type = params.get("propertyType") as PropertyType | null;
  const purpose = params.get("purpose") as ListingPurpose | null;
  const where = params.get("neighbourhood");
  const what = type ? `${PROPERTY_TYPE_LABELS[type]}s` : "Properties";
  const how = purpose ? ` ${PURPOSE_LABELS[purpose].toLowerCase()}` : "";
  return `${what}${how}${where ? ` in ${where}` : ""}`;
}

export function ExploreView() {
  const params = useSearchParams();
  const filter = filterFromParams(params);
  const query = useListingSearch(filter);
  const { isSignedIn, isLoading: authLoading } = useAuth();
  const signIn = useSignIn();

  const listings = query.data?.pages.flatMap((p) => p.content) ?? [];
  const total = query.data?.pages[0]?.totalElements;

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">Explore</p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight">{headline(params)}</h1>
          <p className="mt-1 text-muted-foreground">
            {total === undefined ? "Searching…" : `${total.toLocaleString()} ${total === 1 ? "result" : "results"}`}
            {hasActiveFilters(filter) ? " matching your filters" : ", featured first"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SearchFilters mode="sheet" />
          <SortSelect />
          <Button variant="outline" asChild>
            <Link href={`/properties/map?${params.toString()}`}>
              <MapIcon /> Map view
            </Link>
          </Button>
        </div>
      </div>

      {!authLoading && !isSignedIn && (
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-gold/40 bg-gold-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-forest-ink">
            <span className="font-semibold">Prices, locations and seller details are for members.</span> Sign in free
            with Google to see everything.
          </p>
          <Button size="sm" onClick={() => signIn()}>
            Sign in to unlock
          </Button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <SearchFilters mode="panel" />
        <div>
          {query.isError ? (
            <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
          ) : !query.isPending && listings.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No properties match yet"
              description="Try widening your budget, removing a filter, or searching a nearby neighbourhood."
              action={
                <Button variant="outline" asChild>
                  <Link href="/properties">Clear all filters</Link>
                </Button>
              }
            />
          ) : (
            <>
              <PropertyGrid listings={listings} loading={query.isPending} className="md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" />
              {query.hasNextPage && (
                <div className="mt-10 flex justify-center">
                  <Button variant="outline" onClick={() => query.fetchNextPage()} disabled={query.isFetchingNextPage}>
                    {query.isFetchingNextPage ? "Loading…" : "Load more properties"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
