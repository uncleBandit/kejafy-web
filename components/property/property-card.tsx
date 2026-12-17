"use client";

import Link from "next/link";
import { Bath, BedDouble, Lock, MapPin, Navigation } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  bedroomsLabel,
  formatPrice,
  listingCover,
  priceSuffix,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ListingFeedItem } from "@/types";
import { FeaturedBadge, VerifiedBadge } from "./badges";
import { PropertyMedia } from "./property-media";
import { ReelGrid } from "./reel-card";
import { SaveButton } from "./save-button";

export function PropertyCard({ listing, className }: { listing: ListingFeedItem; className?: string }) {
  const cover = listingCover(listing);
  const title = listing.locked ? "Sign in to view this property" : listing.title;

  return (
    <Link
      href={`/properties/${listing.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative">
        <PropertyMedia
          src={cover}
          alt={listing.title ?? "Property"}
          seed={listing.id}
          showPlay={listing.videos.length > 0}
          className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.02]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {listing.featured && <FeaturedBadge />}
          {listing.verified && <VerifiedBadge level={listing.verificationLevel} compact />}
        </div>
        <SaveButton listing={listing} className="absolute top-3 right-3" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        {listing.locked ? (
          <LockedDetails />
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xl font-semibold tracking-tight text-forest-ink">
                  {formatPrice(listing.priceAmount, listing.priceCurrency ?? "KES")}
                  <span className="text-sm font-normal text-muted-foreground">{priceSuffix(listing.purpose)}</span>
                </p>
              </div>
              {listing.purpose && (
                <span className="shrink-0 rounded-full bg-gold-soft px-2.5 py-1 text-xs font-medium text-gold-deep">
                  {PURPOSE_LABELS[listing.purpose]}
                </span>
              )}
            </div>
            <h3 className="line-clamp-1 font-medium text-foreground">{title}</h3>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0" />
              <span className="line-clamp-1">{listing.neighbourhood}</span>
              {listing.distanceKm != null && (
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs">
                  <Navigation className="size-3" /> {listing.distanceKm.toFixed(1)} km
                </span>
              )}
            </p>
            <div className="mt-auto flex items-center gap-4 border-t border-border/70 pt-3 text-sm text-muted-foreground">
              {listing.propertyType && (
                <span className="font-medium text-foreground">{PROPERTY_TYPE_LABELS[listing.propertyType]}</span>
              )}
              {bedroomsLabel(listing.bedrooms) && (
                <span className="inline-flex items-center gap-1">
                  <BedDouble className="size-4" /> {bedroomsLabel(listing.bedrooms)}
                </span>
              )}
              {listing.bathrooms != null && (
                <span className="inline-flex items-center gap-1">
                  <Bath className="size-4" /> {listing.bathrooms}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </Link>
  );
}

function LockedDetails() {
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="space-y-2" aria-hidden>
        <div className="h-6 w-32 rounded-md bg-muted blur-[1px]" />
        <div className="h-4 w-3/4 rounded-md bg-muted" />
        <div className="h-4 w-1/2 rounded-md bg-muted" />
      </div>
      <p className="mt-auto flex items-center gap-2 border-t border-border/70 pt-3 text-sm font-medium text-forest-ink">
        <Lock className="size-4 text-gold-deep" />
        Sign in to see price and location
      </p>
    </div>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

/**
 * Marketplace grids show listings as vertical reels (Kejafy is video-first).
 * PropertyCard stays for compact lists such as the map sidebar.
 */
export function PropertyGrid({
  listings,
  loading,
  skeletons = 8,
  className,
}: {
  listings?: ListingFeedItem[];
  loading?: boolean;
  skeletons?: number;
  className?: string;
}) {
  return <ReelGrid listings={listings} loading={loading} skeletons={skeletons} className={className} />;
}
