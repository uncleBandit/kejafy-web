"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, CloudOff, HomeIcon, LayoutGrid, Loader2, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/navigation/logo";
import { UserMenu } from "@/components/navigation/user-menu";
import { useListing, useListingSearch } from "@/hooks/use-listings";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import type { ListingFeedItem, ListingPurpose } from "@/types";
import { ReelSlide } from "./reel-slide";

const TABS: { value: ListingPurpose | null; label: string }[] = [
  { value: null, label: "For you" },
  { value: "FOR_RENT", label: "Rent" },
  { value: "FOR_SALE", label: "Buy" },
];

/**
 * Full-screen vertical reel feed, the web version of the Android app's
 * ReelFeedScreen: snap-scroll (or arrow keys) through video tours from
 * the live feed, featured listings first.
 */
export function ReelFeed() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const purpose = params.get("purpose") as ListingPurpose | null;
  const startId = params.get("start");

  const feed = useListingSearch(purpose ? { purpose } : {}, 10);
  const start = useListing(startId ?? "");
  const startListing = startId && start.data ? start.data : null;

  const reels = useMemo(() => {
    const fromFeed = feed.data?.pages.flatMap((p) => p.content) ?? [];
    const withVideo = fromFeed.filter((l) => l.videos.length > 0);
    if (!startListing) return withVideo;
    return [startListing, ...withVideo.filter((l) => l.id !== startListing.id)];
  }, [feed.data, startListing]);

  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);
  const slides = useRef<(HTMLElement | null)[]>([]);

  // Which reel is on screen.
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio >= 0.6) {
            setActive(Number((e.target as HTMLElement).dataset.index));
          }
        }
      },
      { root, threshold: [0.6] },
    );
    slides.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [reels.length]);

  // Keep a few reels ahead loaded.
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed;
  useEffect(() => {
    if (active >= reels.length - 3 && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [active, reels.length, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const go = useCallback(
    (delta: number) => {
      const next = Math.max(0, Math.min(reels.length - 1, active + delta));
      slides.current[next]?.scrollIntoView({ behavior: "smooth" });
    },
    [active, reels.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "m") {
        setMuted((m) => !m);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const setPurpose = (value: ListingPurpose | null) => {
    const next = new URLSearchParams();
    if (value) next.set("purpose", value);
    router.replace(next.size ? `${pathname}?${next}` : pathname);
    scroller.current?.scrollTo({ top: 0 });
  };

  const loading = feed.isPending || (!!startId && start.isPending);

  return (
    <div className="relative h-dvh overflow-hidden bg-forest-night text-white">
      {/* Ambient backdrop from the current reel */}
      <Backdrop listing={reels[active]} />

      {/* Top bar */}
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 bg-gradient-to-b from-black/50 to-transparent px-4 py-3 sm:px-6">
        <Logo inverted className="hidden sm:flex" />
        <Link href="/" className="sm:hidden" aria-label="Home">
          <HomeIcon className="size-5" />
        </Link>
        <nav className="flex gap-1 rounded-full bg-white/10 p-1 backdrop-blur-md" aria-label="Reel filter">
          {TABS.map((t) => (
            <button
              key={t.label}
              onClick={() => setPurpose(t.value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                purpose === t.value ? "bg-white text-forest-deep" : "text-white/80 hover:text-white",
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="hidden text-white hover:bg-white/10 hover:text-white md:inline-flex" asChild>
            <Link href="/properties" aria-label="Grid view">
              <LayoutGrid />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" className="hidden text-white hover:bg-white/10 hover:text-white md:inline-flex" asChild>
            <Link href="/properties/map" aria-label="Map view">
              <MapIcon />
            </Link>
          </Button>
          <UserMenu inverted />
        </div>
      </header>

      {/* Reels */}
      <div ref={scroller} className="relative z-10 h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="size-8 animate-spin text-gold" />
          </div>
        ) : feed.isError ? (
          <Message title="Can't load reels" body={errorMessage(feed.error)} action={<Button onClick={() => feed.refetch()}>Try again</Button>} />
        ) : reels.length === 0 ? (
          <Message
            title="No reels yet"
            body="New video tours appear here as soon as listings pass review."
            action={
              <Button asChild>
                <Link href="/properties">Browse all properties</Link>
              </Button>
            }
          />
        ) : (
          reels.map((listing, i) => (
            <section
              key={listing.id}
              ref={(el) => {
                slides.current[i] = el;
              }}
              data-index={i}
              className="h-full snap-start snap-always pt-16 sm:pt-16"
            >
              {Math.abs(i - active) <= 2 ? (
                <ReelSlide listing={listing} active={i === active} muted={muted} onToggleMute={() => setMuted((m) => !m)} />
              ) : (
                <div className="h-full" />
              )}
            </section>
          ))
        )}
        {isFetchingNextPage && (
          <div className="flex h-24 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-gold" />
          </div>
        )}
      </div>

      {/* Up / down (desktop) */}
      {reels.length > 1 && (
        <div className="absolute top-1/2 right-6 z-20 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
          <button
            onClick={() => go(-1)}
            disabled={active === 0}
            className="flex size-12 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20 disabled:opacity-30"
            aria-label="Previous reel"
          >
            <ChevronUp />
          </button>
          <button
            onClick={() => go(1)}
            disabled={active >= reels.length - 1}
            className="flex size-12 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20 disabled:opacity-30"
            aria-label="Next reel"
          >
            <ChevronDown />
          </button>
          <p className="text-center text-xs text-white/50 tabular-nums">
            {active + 1}/{reels.length}
          </p>
        </div>
      )}
    </div>
  );
}

function Backdrop({ listing }: { listing?: ListingFeedItem }) {
  const thumb = listing ? [...listing.videos].sort((a, b) => a.displayOrder - b.displayOrder)[0]?.thumbnailUrl : null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block">
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element -- decorative blur of the current reel
        <img key={thumb} src={thumb} alt="" className="size-full scale-110 object-cover opacity-35 blur-3xl transition-opacity duration-700" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-forest-night/60 via-forest-night/40 to-forest-night/80" />
    </div>
  );
}

function Message({ title, body, action }: { title: string; body: string; action: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <CloudOff className="size-8 text-gold" />
      <p className="text-xl font-semibold">{title}</p>
      <p className="max-w-sm text-sm text-white/70">{body}</p>
      <div className="mt-2">{action}</div>
    </div>
  );
}
