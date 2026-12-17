"use client";

import Link from "next/link";
import { BadgeCheck, Lock, MapPin, Play } from "lucide-react";
import { useLatestListings } from "@/hooks/use-listings";
import { formatPriceCompact, priceSuffix } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ListingFeedItem } from "@/types";
import { firstVideo } from "@/components/property/reel-card";

/** Three live reels from the server in phone frames: the homepage hero visual. */
export function HeroReels() {
  // Same query (and cache entry) as the homepage listing strip.
  const { data, isPending } = useLatestListings(8);
  const reels = (data?.content ?? []).filter((l) => l.videos.length > 0).slice(0, 3);

  const frames: { className: string; listing?: ListingFeedItem }[] = [
    { className: "left-0 top-16 w-[44%] -rotate-6 opacity-90", listing: reels[1] },
    { className: "right-0 top-16 w-[44%] rotate-6 opacity-90", listing: reels[2] },
    { className: "left-1/2 top-0 w-[54%] -translate-x-1/2 z-10", listing: reels[0] },
  ];

  return (
    <div className="relative mx-auto aspect-[5/6] w-full max-w-lg" aria-label="Latest video tours">
      {frames.map((f, i) => (
        <Phone key={i} className={f.className} listing={f.listing} loading={isPending} main={i === 2} />
      ))}
      <Link
        href="/reels"
        className="absolute -bottom-2 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-forest-deep shadow-xl transition hover:scale-105"
      >
        <Play className="size-4 fill-forest-deep" /> Watch all reels
      </Link>
    </div>
  );
}

function Phone({
  className,
  listing,
  loading,
  main,
}: {
  className: string;
  listing?: ListingFeedItem;
  loading: boolean;
  main?: boolean;
}) {
  const video = listing ? firstVideo(listing) : null;
  return (
    <div
      className={cn(
        "absolute aspect-[9/19] overflow-hidden rounded-[2.2rem] border-[6px] border-[#0b1b1e] bg-forest-deep shadow-2xl ring-1 ring-white/10",
        className,
      )}
    >
      {/* notch */}
      <span className="absolute top-2 left-1/2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#0b1b1e]" />
      {video ? (
        <Link href={`/reels?start=${listing!.id}`} className="block size-full">
          <video
            src={video.videoUrl}
            poster={video.thumbnailUrl ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            preload={main ? "auto" : "metadata"}
            className="size-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />
          <div className="absolute inset-x-3 bottom-4 space-y-1 text-white">
            {listing!.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-medium text-success">
                <BadgeCheck className="size-3" /> Verified
              </span>
            )}
            {listing!.locked ? (
              <p className="flex items-center gap-1 text-xs font-medium">
                <Lock className="size-3 text-gold" /> Members-only price
              </p>
            ) : (
              <>
                <p className={cn("font-semibold", main ? "text-lg" : "text-sm")}>
                  {formatPriceCompact(listing!.priceAmount, listing!.priceCurrency ?? "KES")}
                  <span className="text-[10px] font-normal text-white/70">{priceSuffix(listing!.purpose)}</span>
                </p>
                <p className="flex items-center gap-1 text-[11px] text-white/80">
                  <MapPin className="size-3" />
                  <span className="line-clamp-1">{listing!.neighbourhood}</span>
                </p>
              </>
            )}
          </div>
        </Link>
      ) : (
        <div className={cn("size-full bg-gradient-to-br from-forest-light to-forest-deep", loading && "animate-pulse")} />
      )}
    </div>
  );
}
