import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building,
  Building2,
  Home,
  KeyRound,
  LandPlot,
  MessageSquareText,
  PlayCircle,
  ShieldCheck,
  Store,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroSearch } from "@/components/property/hero-search";
import { FeaturedListings } from "@/components/property/listing-sections";
import { HeroReels } from "@/components/reels/hero-reels";

const CATEGORIES = [
  { label: "Apartments", type: "APARTMENT", icon: Building2, note: "City living" },
  { label: "Houses", type: "HOUSE", icon: Home, note: "Space to grow" },
  { label: "Bedsitters & studios", type: "BEDSITTER", icon: KeyRound, note: "First places" },
  { label: "Land", type: "LAND", icon: LandPlot, note: "Build your own" },
  { label: "Commercial", type: "COMMERCIAL", icon: Store, note: "Shops & spaces" },
  { label: "Offices", type: "OFFICE", icon: Building, note: "Work nearby" },
];

const TRUST = [
  {
    icon: ShieldCheck,
    title: "Every seller is ID-checked",
    body: "Agents, owners and developers submit national ID and a selfie before they can list a single property.",
  },
  {
    icon: BadgeCheck,
    title: "Listings reviewed before they go live",
    body: "Our team reviews each listing. Verified properties have had documents checked or a site inspection.",
  },
  {
    icon: Video,
    title: "Reels, not stock photos",
    body: "Walk through the actual home before you travel. What you see is the property you will view.",
  },
  {
    icon: MessageSquareText,
    title: "Talk safely on Kejafy",
    body: "Message sellers without sharing your number. Report anything suspicious in one tap.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest-deep text-white">
        <div
          aria-hidden
          className="absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(60rem 30rem at 85% -10%, rgba(201,162,74,0.35), transparent 60%), radial-gradient(40rem 30rem at -10% 110%, rgba(31,92,72,0.9), transparent 60%)",
          }}
        />
        <svg aria-hidden className="absolute inset-0 size-full opacity-[0.06]">
          <defs>
            <pattern id="hero-grid" width="44" height="44" patternUnits="userSpaceOnUse">
              <path d="M44 0H0v44" fill="none" stroke="#ffffff" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid)" />
        </svg>

        <div className="container-page relative grid gap-14 pt-20 pb-28 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pt-28 lg:pb-36">
          <div className="space-y-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85">
              <PlayCircle className="size-4 text-gold" /> Video tours of verified homes across Kenya
            </span>
            <h1 className="max-w-2xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Don&apos;t just look at photos. <span className="text-gold">Walk through</span> the home first.
            </h1>
            <p className="max-w-xl text-lg text-white/75">
              Every Kejafy listing is a reel: a real video tour filmed at the property, posted by an ID-checked seller
              and reviewed by our team. Scroll, save, and enquire in seconds.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="bg-gold text-forest-deep hover:bg-gold/90" asChild>
                <Link href="/reels">
                  <PlayCircle /> Watch reels
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                asChild
              >
                <Link href="/properties">
                  Explore properties <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>

          <div className="hidden lg:block">
            <HeroReels />
          </div>
        </div>
      </section>

      {/* Search, overlapping the hero */}
      <div className="container-page relative z-10 -mt-14">
        <HeroSearch />
      </div>

      {/* Categories */}
      <section className="container-page pt-20">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c.type}
              href={`/properties?propertyType=${c.type}`}
              className="group rounded-2xl border border-border/70 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-forest/30 hover:shadow-lift"
            >
              <span className="mb-4 flex size-11 items-center justify-center rounded-xl bg-accent text-forest-ink transition-colors group-hover:bg-forest group-hover:text-white">
                <c.icon className="size-5" />
              </span>
              <p className="font-medium">{c.label}</p>
              <p className="text-xs text-muted-foreground">{c.note}</p>
            </Link>
          ))}
        </div>
      </section>

      <FeaturedListings />

      {/* Trust */}
      <section className="bg-card py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">Why Kejafy</p>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Trust is built in, not bolted on.
            </h2>
            <p className="text-muted-foreground">
              Fake listings and upfront &ldquo;viewing fees&rdquo; cost Kenyans time and money. Kejafy is designed to make that
              much harder, from who can list to what a listing has to show.
            </p>
            <Button variant="link" className="px-0" asChild>
              <Link href="/how-it-works#verification">
                How verification works <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {TRUST.map((t) => (
              <div key={t.title} className="rounded-2xl border border-border/70 bg-background p-6">
                <t.icon className="mb-4 size-6 text-forest-ink" />
                <h3 className="font-semibold">{t.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seller CTA */}
      <section className="container-page py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest-deep px-8 py-14 text-white sm:px-14">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ background: "radial-gradient(40rem 20rem at 100% 0%, rgba(201,162,74,0.35), transparent 60%)" }}
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div className="space-y-4">
              <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Agents, owners and developers: list where serious buyers look.
              </h2>
              <p className="max-w-xl text-white/75">
                Get verified once, publish video-first listings, and manage enquiries from one dashboard. Your first
                listings are free.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Button size="lg" className="bg-gold text-forest-deep hover:bg-gold/90" asChild>
                <Link href="/register?as=agent">List your property</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                asChild
              >
                <Link href="/how-it-works#sellers">Learn more</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
