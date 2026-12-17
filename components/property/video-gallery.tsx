"use client";

/* eslint-disable @next/next/no-img-element -- thumbnails come from the API's storage bucket */
import { useState } from "react";
import Link from "next/link";
import { Clapperboard, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ListingVideo } from "@/types";
import { PropertyMedia } from "./property-media";

function duration(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Cinema-style player: the vertical reel sits centred over a blurred copy of its own thumbnail. */
export function VideoGallery({ videos, title, seed }: { videos: ListingVideo[]; title: string; seed: number }) {
  const sorted = [...videos].sort((a, b) => a.displayOrder - b.displayOrder);
  const [index, setIndex] = useState(0);
  const current = sorted[index];

  if (!current) {
    return <PropertyMedia src={null} alt={title} seed={seed} className="aspect-video rounded-3xl" />;
  }

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-forest-deep shadow-card">
      {current.thumbnailUrl && (
        <img
          src={current.thumbnailUrl}
          alt=""
          aria-hidden
          className="absolute inset-0 size-full scale-125 object-cover opacity-50 blur-3xl"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-br from-forest-deep/70 via-transparent to-black/60" />

      <div className="relative flex flex-col items-center gap-4 p-4 sm:flex-row sm:items-stretch sm:justify-center sm:gap-6 sm:p-6">
        <div className="w-full max-w-[22rem] overflow-hidden rounded-[1.5rem] bg-black shadow-2xl ring-1 ring-white/10">
          <video
            key={current.id}
            src={current.videoUrl}
            poster={current.thumbnailUrl ?? undefined}
            controls
            autoPlay
            muted
            playsInline
            preload="metadata"
            className="aspect-[9/16] max-h-[78vh] w-full bg-black object-contain"
          >
            Your browser can&apos;t play this video.
          </video>
        </div>

        <div className="flex w-full flex-row gap-3 sm:w-28 sm:flex-col sm:justify-between">
          {sorted.length > 1 && (
            <div className="flex gap-3 overflow-x-auto sm:flex-col sm:overflow-y-auto">
              {sorted.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    "relative aspect-[9/16] w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:w-full",
                    i === index ? "border-gold" : "border-white/10 opacity-70 hover:opacity-100",
                  )}
                  aria-label={`Play video ${i + 1}`}
                  aria-current={i === index}
                >
                  {v.thumbnailUrl ? (
                    <img src={v.thumbnailUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center bg-forest text-white">
                      <PlayCircle className="size-6" />
                    </span>
                  )}
                  {v.durationSeconds ? (
                    <span className="absolute right-1 bottom-1 rounded bg-black/60 px-1 text-[10px] text-white">
                      {duration(v.durationSeconds)}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          )}
          <Link
            href={`/reels?start=${seed}`}
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 self-end rounded-full bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur transition hover:bg-white/20 sm:ml-0 sm:w-full sm:justify-center"
          >
            <Clapperboard className="size-3.5" /> Reel view
          </Link>
        </div>
      </div>
    </div>
  );
}
