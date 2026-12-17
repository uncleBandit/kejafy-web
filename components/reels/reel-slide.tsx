"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  Bath,
  BedDouble,
  Heart,
  Info,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquare,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FeaturedBadge, VerifiedBadge } from "@/components/property/badges";
import { useAuth, useSignIn } from "@/hooks/use-auth";
import { useSaveProperty } from "@/hooks/use-save-property";
import {
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  bedroomsLabel,
  formatPrice,
  initials,
  priceSuffix,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { enquiriesService } from "@/services/enquiries";
import type { ListingFeedItem } from "@/types";

/** One full-height reel: the listing's video tours, with actions and facts over them. */
export function ReelSlide({
  listing,
  active,
  muted,
  onToggleMute,
}: {
  listing: ListingFeedItem;
  active: boolean;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const router = useRouter();
  const { user, isSignedIn } = useAuth();
  const signIn = useSignIn();
  const save = useSaveProperty(listing);
  const videos = [...listing.videos].sort((a, b) => a.displayOrder - b.displayOrder);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const current = videos[index];

  // Only the reel on screen plays; it restarts when you come back to it.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (active && !paused) el.play().catch(() => setPaused(true));
    else el.pause();
  }, [active, paused, index]);

  useEffect(() => {
    if (!active && videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, [active]);

  const enquire = useMutation({
    mutationFn: () => enquiriesService.start(listing.id),
    onSuccess: (c) => router.push(`${user?.role === "AGENT" ? "/agent/dashboard" : "/dashboard"}/enquiries/${c.id}`),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const share = async () => {
    const url = `${window.location.origin}/properties/${listing.id}`;
    try {
      if (navigator.share) await navigator.share({ title: listing.title ?? "Kejafy property", url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      // share sheet dismissed
    }
  };

  const isOwn = !!user && user.id === listing.sellerId;

  return (
    <div className="relative flex h-full w-full items-center justify-center gap-5 px-0 sm:py-4 lg:px-6">
      {/* Video stage */}
      <div className="relative h-full w-full overflow-hidden bg-black sm:aspect-[9/16] sm:w-auto sm:rounded-[2rem] sm:shadow-2xl sm:ring-1 sm:ring-white/10">
        {current ? (
          <video
            key={current.id}
            ref={videoRef}
            src={current.videoUrl}
            poster={current.thumbnailUrl ?? undefined}
            muted={muted}
            playsInline
            preload={active ? "auto" : "metadata"}
            loop={videos.length === 1}
            onEnded={() => setIndex((i) => (i + 1) % videos.length)}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              setProgress(v.duration ? v.currentTime / v.duration : 0);
            }}
            onClick={() => setPaused((p) => !p)}
            className="size-full cursor-pointer object-cover"
          />
        ) : (
          <div className="size-full bg-gradient-to-br from-forest-light to-forest-deep" />
        )}

        {/* Scrims */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        {/* Paused indicator */}
        {paused && (
          <button
            onClick={() => setPaused(false)}
            className="absolute top-1/2 left-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur"
            aria-label="Play"
          >
            <Play className="ml-1 size-9 fill-white" />
          </button>
        )}

        {/* Segment bars when the listing has several videos */}
        <div className="absolute inset-x-4 top-20 flex gap-1 sm:top-4">
          {videos.length > 1 &&
            videos.map((v, i) => (
              <button
                key={v.id}
                onClick={() => setIndex(i)}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
                aria-label={`Video ${i + 1}`}
              >
                <span
                  className="block h-full rounded-full bg-white"
                  style={{ width: i < index ? "100%" : i === index ? `${progress * 100}%` : "0%" }}
                />
              </button>
            ))}
        </div>

        {/* Facts */}
        <div className="absolute inset-x-4 bottom-5 space-y-3 pr-16 text-white sm:pr-4 lg:pr-4">
          <div className="flex flex-wrap gap-1.5">
            {listing.featured && <FeaturedBadge />}
            {listing.verified && <VerifiedBadge level={listing.verificationLevel} />}
            {listing.purpose && (
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium backdrop-blur">
                {PURPOSE_LABELS[listing.purpose]}
              </span>
            )}
          </div>

          {listing.locked ? (
            <div className="space-y-2">
              <p className="text-xl font-semibold">A members-only home</p>
              <p className="max-w-xs text-sm text-white/80">Sign in free to see the price, the exact location and who&apos;s selling.</p>
              <Button onClick={() => signIn()} className="bg-gold text-forest-deep hover:bg-gold/90">
                <Lock /> Sign in to unlock
              </Button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="text-3xl leading-none font-semibold tracking-tight">
                {formatPrice(listing.priceAmount, listing.priceCurrency ?? "KES")}
                <span className="text-base font-normal text-white/70">{priceSuffix(listing.purpose)}</span>
              </p>
              <p className="text-base font-medium">{listing.title}</p>
              <p className="flex items-center gap-1.5 text-sm text-white/80">
                <MapPin className="size-4" /> {listing.neighbourhood}
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs">
                {listing.propertyType && (
                  <span className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">{PROPERTY_TYPE_LABELS[listing.propertyType]}</span>
                )}
                {bedroomsLabel(listing.bedrooms) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
                    <BedDouble className="size-3.5" /> {bedroomsLabel(listing.bedrooms)}
                  </span>
                )}
                {listing.bathrooms != null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
                    <Bath className="size-3.5" /> {listing.bathrooms}
                  </span>
                )}
              </div>
            </div>
          )}

          {listing.sellerId && (
            <Link href={`/sellers/${listing.sellerId}`} className="flex w-fit items-center gap-2.5 rounded-full bg-white/10 py-1 pr-4 pl-1 backdrop-blur hover:bg-white/20">
              <Avatar className="size-8 ring-2 ring-gold">
                {listing.sellerAvatarUrl && <AvatarImage src={listing.sellerAvatarUrl} alt="" />}
                <AvatarFallback className="bg-forest text-xs text-white">{initials(listing.sellerName)}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{listing.sellerName ?? "Verified seller"}</span>
            </Link>
          )}

          <div className="flex gap-2 pt-1">
            <Button asChild variant="outline" className="border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white">
              <Link href={`/properties/${listing.id}`}>
                <Info /> Details
              </Link>
            </Button>
            {!isOwn && (
              <Button
                className="bg-gold text-forest-deep hover:bg-gold/90"
                disabled={enquire.isPending}
                onClick={() => (isSignedIn ? enquire.mutate() : signIn())}
              >
                <MessageSquare /> {enquire.isPending ? "Opening…" : "Enquire"}
              </Button>
            )}
          </div>
        </div>

        {/* Progress */}
        {videos.length <= 1 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
            <div className="h-full bg-gold transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
          </div>
        )}

        {/* Rail (mobile: over the video) */}
        <div className="absolute right-3 bottom-40 sm:hidden">
          <Rail
            saved={save.isSaved}
            likeCount={listing.likeCount}
            commentCount={listing.commentCount}
            listingId={listing.id}
            muted={muted}
            paused={paused}
            onSave={save.toggle}
            onShare={share}
            onMute={onToggleMute}
            onPause={() => setPaused((p) => !p)}
          />
        </div>
      </div>

      {/* Rail (desktop: beside the video) */}
      <div className="hidden self-end pb-10 sm:block">
        <Rail
          saved={save.isSaved}
          likeCount={listing.likeCount}
          commentCount={listing.commentCount}
          listingId={listing.id}
          muted={muted}
          paused={paused}
          onSave={save.toggle}
          onShare={share}
          onMute={onToggleMute}
          onPause={() => setPaused((p) => !p)}
        />
      </div>
    </div>
  );
}

function RailButton({
  label,
  children,
  onClick,
  href,
  count,
  active,
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  count?: number | string;
  active?: boolean;
}) {
  const inner = (
    <>
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/15 backdrop-blur-md transition-all group-hover:scale-110 group-hover:bg-white/20",
          active && "bg-white text-[#e5484d]",
        )}
      >
        {children}
      </span>
      {count !== undefined && <span className="text-xs font-semibold text-white drop-shadow">{count}</span>}
    </>
  );
  return href ? (
    <Link href={href} aria-label={label} className="group flex flex-col items-center gap-1">
      {inner}
    </Link>
  ) : (
    <button onClick={onClick} aria-label={label} className="group flex flex-col items-center gap-1">
      {inner}
    </button>
  );
}

function Rail(props: {
  saved: boolean;
  likeCount: number;
  commentCount: number;
  listingId: number;
  muted: boolean;
  paused: boolean;
  onSave: () => void;
  onShare: () => void;
  onMute: () => void;
  onPause: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <RailButton label={props.saved ? "Unsave" : "Save"} onClick={props.onSave} count={props.likeCount} active={props.saved}>
        <Heart className={cn("size-5.5", props.saved && "fill-[#e5484d]")} />
      </RailButton>
      <RailButton label="Questions" href={`/properties/${props.listingId}#questions`} count={props.commentCount}>
        <MessageCircle className="size-5.5" />
      </RailButton>
      <RailButton label="Share" onClick={props.onShare}>
        <Share2 className="size-5" />
      </RailButton>
      <RailButton label={props.muted ? "Unmute" : "Mute"} onClick={props.onMute}>
        {props.muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
      </RailButton>
      <RailButton label={props.paused ? "Play" : "Pause"} onClick={props.onPause}>
        {props.paused ? <Play className="size-5" /> : <Pause className="size-5" />}
      </RailButton>
    </div>
  );
}
