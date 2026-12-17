"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, Lock, MapPinOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { filterFromParams, useListingSearch } from "@/hooks/use-listings";
import { useAuth, useSignIn } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { PropertyCard, PropertyCardSkeleton } from "./property-card";
import { ListingsMap } from "./property-map";
import { SearchFilters, SortSelect } from "./search-filters";

export function MapView() {
  const params = useSearchParams();
  const query = useListingSearch(filterFromParams(params), 30);
  const { isSignedIn, isLoading: authLoading } = useAuth();
  const signIn = useSignIn();
  const [activeId, setActiveId] = useState<number | null>(null);

  const listings = query.data?.pages.flatMap((p) => p.content) ?? [];
  const located = listings.filter((l) => l.latitude != null && l.longitude != null);

  return (
    <div className="grid h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(380px,40%)_1fr]">
      <div className="flex min-h-0 flex-col border-r border-border/70">
        <div className="flex flex-wrap items-center gap-2 border-b border-border/70 bg-background px-4 py-3">
          <SearchFilters mode="sheet" />
          <SortSelect />
          <Button variant="ghost" className="ml-auto" asChild>
            <Link href={`/properties?${params.toString()}`}>
              <LayoutGrid /> Grid
            </Link>
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <p className="mb-4 text-sm text-muted-foreground">
            {query.isPending ? "Searching…" : `${located.length} of ${listings.length} shown on the map`}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {query.isPending
              ? Array.from({ length: 4 }).map((_, i) => <PropertyCardSkeleton key={i} />)
              : listings.map((l) => (
                  <div
                    key={l.id}
                    onMouseEnter={() => setActiveId(l.id)}
                    className={cn("rounded-2xl transition-shadow", activeId === l.id && "ring-2 ring-gold")}
                  >
                    <PropertyCard listing={l} />
                  </div>
                ))}
          </div>
          {query.hasNextPage && (
            <div className="mt-6 flex justify-center">
              <Button variant="outline" onClick={() => query.fetchNextPage()} disabled={query.isFetchingNextPage}>
                {query.isFetchingNextPage ? "Loading…" : "Load more"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="relative hidden min-h-0 lg:block">
        <ListingsMap listings={located} activeId={activeId} onSelect={setActiveId} />
        {!authLoading && !isSignedIn && (
          <MapOverlay
            icon={<Lock className="size-5" />}
            title="Sign in to see properties on the map"
            body="Exact locations are shared with members only, to protect sellers and tenants."
            action={<Button onClick={() => signIn()}>Sign in with Google</Button>}
          />
        )}
        {isSignedIn && !query.isPending && located.length === 0 && (
          <MapOverlay
            icon={<MapPinOff className="size-5" />}
            title="Nothing to show here"
            body="No properties with a location match these filters."
          />
        )}
      </div>
    </div>
  );
}

function MapOverlay({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="absolute inset-0 z-[500] flex items-center justify-center bg-forest-deep/30 backdrop-blur-[2px]">
      <div className="max-w-sm rounded-2xl bg-card p-6 text-center shadow-lift">
        <span className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-accent text-forest-ink">
          {icon}
        </span>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{body}</p>
        {action && <div className="mt-4">{action}</div>}
      </div>
    </div>
  );
}
