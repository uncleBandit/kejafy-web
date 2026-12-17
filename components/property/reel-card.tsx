"use client";

/* eslint-disable @next/next/no-img-element -- thumbnails come from the API's storage bucket */
import Link from "next/link";
import { BedDouble, Heart, Lock, MapPin, MessageCircle, Play } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useReelPlayback } from "@/hooks/use-reel-playback";
import { PROPERTY_TYPE_LABELS, bedroomsLabel, formatPriceCompact, priceSuffix } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ListingFeedItem, ListingVideo } from "@/types";
import { FeaturedBadge, VerifiedBadge } from "./badges";
import { SaveButton } from "./save-button";

export function firstVideo(listing: Pick<ListingFeedItem, "videos">): ListingVideo | null {
  return [...(listing.videos ?? [])].sort((a, b) => a.displayOrder - b.displayOrder)[0] ?? null;
}

function duration(s: number | null | undefined) {
  if (!s) return null;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * A listing as a vertical reel: the video tour plays silently while you hover
 * (or while it's on screen on a phone), with the key facts over the footage.
 */
export function ReelCard({ listing, className, priority }: { listing: ListingFeedItem; className?: string; priority?: boolean }) {
  const video = firstVideo(listing);
  const { videoRef, bind, videoProps, playing } = useReelPlayback({ hoverOnly: true, threshold: 0.7 });

  return (
    <Link
      href={`/reels?start=${listing.id}`}
      {...bind}
      className={cn(
        "group relative block aspect-[9/16] overflow-hidden rounded-[1.75rem] bg-forest-deep shadow-card ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
        className,
      )}
    >
      {/* Footage */}
      {video?.thumbnailUrl && (
        <img
          src={video.thumbnailUrl}
          alt=""
          loading={priority ? "eager" : "lazy"}
          className={cn(
            "absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105",
            playing && "opacity-0",
          )}
        />
      )}
      {video ? (
        <video
          ref={videoRef}
          {...videoProps}
          src={video.videoUrl}
          poster={video.thumbnailUrl ?? undefined}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-forest-light to-forest-deep" />
      )}

      {/* Scrims */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

      {/* Top row */}
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {listing.featured && <FeaturedBadge />}
          {listing.verified && <VerifiedBadge level={listing.verificationLevel} compact />}
        </div>
        <SaveButton listing={listing} />
      </div>

      {/* Play indicator */}
      {video && (
        <span
          className={cn(
            "absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white ring-1 ring-white/40 backdrop-blur-md transition-all duration-300",
            playing ? "scale-75 opacity-0" : "opacity-100 group-hover:scale-110",
          )}
        >
          <Play className="ml-0.5 size-6 fill-white" />
        </span>
      )}

      {/* Right rail */}
      <div className="absolute right-3 bottom-28 flex flex-col items-center gap-3 text-white">
        <span className="flex flex-col items-center text-[11px] font-medium drop-shadow">
          <Heart className="size-5" />
          {listing.likeCount}
        </span>
        <span className="flex flex-col items-center text-[11px] font-medium drop-shadow">
          <MessageCircle className="size-5" />
          {listing.commentCount}
        </span>
      </div>

      {/* Facts */}
      <div className="absolute inset-x-4 bottom-4 space-y-1.5 text-white">
        {listing.locked ? (
          <>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-forest-deep">
              <Lock className="size-3.5" /> Members only
            </p>
            <p className="text-sm text-white/85">Sign in to see the price and location</p>
          </>
        ) : (
          <>
            <p className="text-2xl leading-none font-semibold tracking-tight drop-shadow">
              {formatPriceCompact(listing.priceAmount, listing.priceCurrency ?? "KES")}
              <span className="text-sm font-normal text-white/75">{priceSuffix(listing.purpose)}</span>
            </p>
            <p className="line-clamp-1 text-sm font-medium">{listing.title}</p>
            <p className="flex items-center gap-1 text-xs text-white/80">
              <MapPin className="size-3.5 shrink-0" />
              <span className="line-clamp-1">{listing.neighbourhood}</span>
            </p>
          </>
        )}
        <div className="flex items-center gap-2 pt-1 text-[11px] text-white/75">
          {listing.propertyType && (
            <span className="rounded-full bg-white/15 px-2 py-0.5 backdrop-blur">{PROPERTY_TYPE_LABELS[listing.propertyType]}</span>
          )}
          {bedroomsLabel(listing.bedrooms) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 backdrop-blur">
              <BedDouble className="size-3" /> {bedroomsLabel(listing.bedrooms)}
            </span>
          )}
          {duration(video?.durationSeconds) && <span className="ml-auto tabular-nums">{duration(video?.durationSeconds)}</span>}
        </div>
      </div>
    </Link>
  );
}

export function ReelCardSkeleton() {
  return <Skeleton className="aspect-[9/16] rounded-[1.75rem]" />;
}

export function ReelGrid({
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
  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4", className)}>
      {loading
        ? Array.from({ length: skeletons }).map((_, i) => <ReelCardSkeleton key={i} />)
        : listings?.map((l, i) => <ReelCard key={l.id} listing={l} priority={i < 4} />)}
    </div>
  );
}
