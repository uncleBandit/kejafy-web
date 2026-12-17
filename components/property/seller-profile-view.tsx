"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { BadgeCheck, Building2, CalendarDays, Home } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { listingKeys } from "@/hooks/use-listings";
import { SELLER_TYPE_LABELS, formatDate, initials } from "@/lib/format";
import { errorMessage } from "@/services/api";
import { propertiesService } from "@/services/properties";
import { PropertyGrid } from "./property-card";

export function SellerProfileView({ id }: { id: string }) {
  const seller = useQuery({ queryKey: listingKeys.seller(id), queryFn: () => propertiesService.seller(id) });
  const listings = useInfiniteQuery({
    queryKey: listingKeys.sellerListings(id),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => propertiesService.sellerListings(id, { page: pageParam }),
    getNextPageParam: (last) => (last.last ? undefined : last.number + 1),
  });

  if (seller.isError) {
    return (
      <div className="container-page py-16">
        <ErrorState message={errorMessage(seller.error)} onRetry={() => seller.refetch()} />
      </div>
    );
  }

  const s = seller.data;
  const items = listings.data?.pages.flatMap((p) => p.content) ?? [];

  return (
    <div className="container-page space-y-10 py-10">
      <div className="flex flex-col gap-6 rounded-3xl border border-border/70 bg-card p-8 shadow-card sm:flex-row sm:items-center">
        {s ? (
          <Avatar className="size-20">
            {s.avatarUrl && <AvatarImage src={s.avatarUrl} alt="" />}
            <AvatarFallback className="bg-forest text-2xl text-white">{initials(s.name)}</AvatarFallback>
          </Avatar>
        ) : (
          <Skeleton className="size-20 rounded-full" />
        )}
        <div className="flex-1 space-y-2">
          {s ? (
            <>
              <h1 className="text-2xl font-semibold tracking-tight">{s.name}</h1>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium text-success">
                  <BadgeCheck className="size-4" /> ID-verified {s.sellerType ? SELLER_TYPE_LABELS[s.sellerType].toLowerCase() : "seller"}
                </span>
                {s.memberSince && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-4" /> Member since {formatDate(s.memberSince, { month: "long", year: "numeric" })}
                  </span>
                )}
              </div>
              {s.locked && <p className="text-xs text-muted-foreground">Sign in to see this seller&apos;s full name and photo.</p>}
            </>
          ) : (
            <>
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-72" />
            </>
          )}
        </div>
        {s && (
          <div className="flex gap-3">
            <div className="rounded-2xl bg-muted/60 px-5 py-3 text-center">
              <p className="text-2xl font-semibold">{s.liveListings}</p>
              <p className="text-xs text-muted-foreground">Live listings</p>
            </div>
            <div className="rounded-2xl bg-success-soft px-5 py-3 text-center">
              <p className="text-2xl font-semibold text-success">{s.verifiedListings}</p>
              <p className="text-xs text-success/80">Verified</p>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Building2 className="size-5 text-forest-ink" /> Listings
        </h2>
        {!listings.isPending && items.length === 0 ? (
          <EmptyState icon={Home} title="No live listings" description="This seller has nothing on the market right now." />
        ) : (
          <PropertyGrid listings={items} loading={listings.isPending} skeletons={3} />
        )}
        {listings.hasNextPage && (
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => listings.fetchNextPage()} disabled={listings.isFetchingNextPage}>
              Load more
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
