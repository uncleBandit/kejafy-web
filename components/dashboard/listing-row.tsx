"use client";

import Link from "next/link";
import { ChevronRight, Eye, Heart, MessageCircle } from "lucide-react";
import { FeaturedBadge, StatusBadge, VerifiedBadge } from "@/components/property/badges";
import { PropertyMedia } from "@/components/property/property-media";
import { PROPERTY_TYPE_LABELS, formatPrice, formatRelative, listingCover, priceSuffix } from "@/lib/format";
import type { ListingDetail } from "@/types";

export function ListingRow({ listing, href }: { listing: ListingDetail; href?: string }) {
  return (
    <Link
      href={href ?? `/agent/dashboard/properties/${listing.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-3 shadow-card transition-all hover:shadow-lift"
    >
      <PropertyMedia src={listingCover(listing)} alt="" seed={listing.id} className="aspect-[4/3] w-28 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={listing.status} />
          {listing.verified && <VerifiedBadge level={listing.verificationLevel} compact />}
          {listing.featured && <FeaturedBadge />}
        </div>
        <p className="truncate font-medium">{listing.title}</p>
        <p className="truncate text-sm text-muted-foreground">
          {formatPrice(listing.priceAmount, listing.priceCurrency)}
          {priceSuffix(listing.purpose)} · {PROPERTY_TYPE_LABELS[listing.propertyType]} · {listing.neighbourhood}
        </p>
        {listing.status === "REJECTED" && listing.rejectionReason && (
          <p className="truncate text-xs text-destructive">Reason: {listing.rejectionReason}</p>
        )}
      </div>
      <div className="hidden shrink-0 items-center gap-4 text-sm text-muted-foreground md:flex">
        <span className="inline-flex items-center gap-1" title="Views">
          <Eye className="size-4" /> {listing.viewCount}
        </span>
        <span className="inline-flex items-center gap-1" title="Saves">
          <Heart className="size-4" /> {listing.likeCount}
        </span>
        <span className="inline-flex items-center gap-1" title="Questions">
          <MessageCircle className="size-4" /> {listing.commentCount}
        </span>
        <span className="w-20 text-right text-xs">{formatRelative(listing.updatedAt)}</span>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
