"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Lock,
  MapPin,
  MessageSquare,
  Share2,
  ShieldAlert,
  Heart,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth, useSignIn } from "@/hooks/use-auth";
import { useListing } from "@/hooks/use-listings";
import {
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  bedroomsLabel,
  formatPrice,
  initials,
  priceSuffix,
} from "@/lib/format";
import { ApiError, errorMessage } from "@/services/api";
import { enquiriesService } from "@/services/enquiries";
import { useSavedStore } from "@/stores/saved-store";
import { FeaturedBadge, VerifiedBadge } from "./badges";
import { ListingQuestions } from "./listing-questions";
import { AmenityList, EnvironmentScores } from "./neighbourhood-insights";
import { SinglePinMap } from "./property-map";
import { ReportDialog } from "./report-dialog";
import { SaveButton } from "./save-button";
import { VideoGallery } from "./video-gallery";

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4 border-t border-border/70 pt-8">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function PropertyDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { user, isSignedIn } = useAuth();
  const signIn = useSignIn();
  const { data: listing, isPending, error, refetch } = useListing(id);
  const refreshSaved = useSavedStore((s) => s.refresh);

  useEffect(() => {
    if (listing && !listing.locked) refreshSaved(listing);
  }, [listing, refreshSaved]);

  const enquire = useMutation({
    mutationFn: () => enquiriesService.start(Number(id)),
    onSuccess: (conversation) => {
      const base = user?.role === "AGENT" ? "/agent/dashboard/enquiries" : "/dashboard/enquiries";
      router.push(`${base}/${conversation.id}`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isPending) return <DetailSkeleton />;
  if (error || !listing) {
    return (
      <div className="container-page py-16">
        <ErrorState
          message={error instanceof ApiError && error.status === 404 ? "This property is no longer available." : errorMessage(error)}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const isOwnListing = !!user && user.id === listing.sellerId;
  const title = listing.locked ? "Members-only property" : listing.title!;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      // user cancelled the share sheet
    }
  };

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft /> Back
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={share}>
            <Share2 /> Share
          </Button>
          <SaveButton listing={listing} variant="inline" className="h-8" />
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-8">
          <VideoGallery videos={listing.videos} title={title} seed={listing.id} />

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {listing.featured && <FeaturedBadge />}
              {listing.verified && <VerifiedBadge level={listing.verificationLevel} />}
              {listing.purpose && (
                <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-medium text-gold-deep">
                  {PURPOSE_LABELS[listing.purpose]}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
            {!listing.locked && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" /> {listing.neighbourhood}
                </span>
                {listing.propertyType && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="size-4" /> {PROPERTY_TYPE_LABELS[listing.propertyType]}
                  </span>
                )}
                {bedroomsLabel(listing.bedrooms) && (
                  <span className="inline-flex items-center gap-1.5">
                    <BedDouble className="size-4" /> {bedroomsLabel(listing.bedrooms)}
                  </span>
                )}
                {listing.bathrooms != null && (
                  <span className="inline-flex items-center gap-1.5">
                    <Bath className="size-4" /> {listing.bathrooms} bath{listing.bathrooms === 1 ? "" : "s"}
                  </span>
                )}
              </div>
            )}
            <div className="flex gap-5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Heart className="size-4" /> {listing.likeCount} saves
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="size-4" /> {listing.commentCount} questions
              </span>
            </div>
          </div>

          {listing.locked ? (
            <div className="rounded-3xl border border-gold/40 bg-gold-soft p-8 text-center">
              <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-white text-gold-deep">
                <Lock className="size-5" />
              </span>
              <h2 className="text-xl font-semibold">See the price, location and seller</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-forest-ink/80">
                Kejafy shares full listing details with signed-in members only. It keeps scrapers and scammers out,
                and it&apos;s free.
              </p>
              <Button className="mt-5" onClick={() => signIn()}>
                Sign in with Google
              </Button>
            </div>
          ) : (
            listing.description && (
              <Section title="About this property">
                <p className="leading-relaxed whitespace-pre-line text-foreground/85">{listing.description}</p>
              </Section>
            )
          )}

          {listing.environmentProfile && (
            <Section title="Neighbourhood report">
              <EnvironmentScores profile={listing.environmentProfile} />
            </Section>
          )}

          {listing.amenities.length > 0 && (
            <Section title="What's nearby">
              <AmenityList amenities={listing.amenities} />
            </Section>
          )}

          {!listing.locked && listing.latitude != null && listing.longitude != null && (
            <Section title="Location">
              <div className="h-80 overflow-hidden rounded-2xl border border-border/70">
                <SinglePinMap lat={Number(listing.latitude)} lng={Number(listing.longitude)} />
              </div>
            </Section>
          )}

          <Section id="questions" title="Questions about this property">
            <ListingQuestions listingId={listing.id} />
          </Section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-card">
            {listing.locked ? (
              <div className="space-y-2">
                <div className="h-8 w-40 rounded-lg bg-muted" />
                <p className="text-sm text-muted-foreground">Sign in to see the asking price.</p>
              </div>
            ) : (
              <p className="text-3xl font-semibold tracking-tight text-forest-ink">
                {formatPrice(listing.priceAmount, listing.priceCurrency ?? "KES")}
                <span className="text-base font-normal text-muted-foreground">{priceSuffix(listing.purpose)}</span>
              </p>
            )}

            {listing.sellerId && (
              <Link
                href={`/sellers/${listing.sellerId}`}
                className="mt-6 flex items-center gap-3 rounded-2xl bg-muted/60 p-3 transition-colors hover:bg-muted"
              >
                <Avatar className="size-11">
                  {listing.sellerAvatarUrl && <AvatarImage src={listing.sellerAvatarUrl} alt="" />}
                  <AvatarFallback className="bg-forest text-white">{initials(listing.sellerName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-medium">{listing.sellerName ?? "Kejafy seller"}</p>
                  <p className="text-xs text-muted-foreground">ID-verified seller · View profile</p>
                </div>
              </Link>
            )}

            <div className="mt-6 space-y-2">
              {isOwnListing ? (
                <Button className="w-full" variant="outline" asChild>
                  <Link href={`/agent/dashboard/properties/${listing.id}`}>Manage this listing</Link>
                </Button>
              ) : isSignedIn ? (
                <Button className="w-full" size="lg" onClick={() => enquire.mutate()} disabled={enquire.isPending}>
                  <MessageSquare /> {enquire.isPending ? "Opening chat…" : "Send an enquiry"}
                </Button>
              ) : (
                <Button className="w-full" size="lg" onClick={() => signIn()}>
                  <MessageSquare /> Sign in to enquire
                </Button>
              )}
              <SaveButton listing={listing} variant="inline" className="w-full" />
            </div>
          </div>

          <div className="rounded-3xl border border-gold/40 bg-gold-soft/60 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-forest-ink">
              <ShieldAlert className="size-4 text-gold-deep" /> Stay safe
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-forest-ink/80">
              <li>Never pay a &ldquo;viewing fee&rdquo; or deposit before seeing the property.</li>
              <li>Keep conversations on Kejafy until you&apos;ve met the seller.</li>
              <li>Check the title or lease documents before any payment.</li>
            </ul>
          </div>

          <div className="px-2">
            <ReportDialog listingId={listing.id} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-page grid gap-10 py-16 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <Skeleton className="aspect-video rounded-3xl" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-80 rounded-3xl" />
    </div>
  );
}
