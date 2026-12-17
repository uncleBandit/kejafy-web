"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  ArrowLeft,
  ExternalLink,
  Eye,
  Film,
  Heart,
  Loader2,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Field } from "@/components/forms/field";
import { ListingForm } from "@/components/forms/listing-form";
import { FeaturedBadge, StatusBadge, VerifiedBadge } from "@/components/property/badges";
import { AmenityList } from "@/components/property/neighbourhood-insights";
import { agentKeys, useFeaturedPackages, useMyListing, useStanding } from "@/hooks/use-agent";
import { authKeys } from "@/hooks/use-auth";
import { AMENITY_TYPES, formatDate, formatPrice, humanize } from "@/lib/format";
import { inspectVideo } from "@/lib/video";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { agentListingsService } from "@/services/properties";
import { uploadFile } from "@/services/uploads";
import { walletService } from "@/services/wallet";
import { authService } from "@/services/auth";
import type { AmenityType, FeaturedPackage, ListingDetail, UpdateEnvironmentProfileRequest } from "@/types";
import { MpesaPayDialog } from "./mpesa-pay";

const EDITABLE = new Set(["DRAFT", "REJECTED"]);
const TABS = ["details", "media", "nearby", "neighbourhood", "promote"] as const;

export function ListingManager({ id }: { id: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { data: listing, isPending, error, refetch } = useMyListing(id);
  const standing = useStanding();

  const tabParam = params.get("tab");
  const tab = TABS.includes(tabParam as (typeof TABS)[number]) ? tabParam! : "details";

  const setListing = (l: ListingDetail) => {
    queryClient.setQueryData(agentKeys.listing(id), l);
    queryClient.invalidateQueries({ queryKey: agentKeys.listings });
  };

  const submit = useMutation({
    mutationFn: () => agentListingsService.submit(Number(id)),
    onSuccess: (l) => {
      setListing(l);
      toast.success("Submitted. We'll review it shortly.");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const archive = useMutation({
    mutationFn: () => agentListingsService.archive(Number(id)),
    onSuccess: (l) => {
      setListing(l);
      toast.success("Listing archived");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isPending) return <Skeleton className="h-[70dvh] rounded-3xl" />;
  if (error || !listing) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  const editable = EDITABLE.has(listing.status);
  const canSubmit = editable && listing.videos.length > 0 && standing.data?.canSubmitListings !== false;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/agent/dashboard/properties">
            <ArrowLeft /> My listings
          </Link>
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              <StatusBadge status={listing.status} />
              {listing.verified && <VerifiedBadge level={listing.verificationLevel} />}
              {listing.featured && <FeaturedBadge />}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{listing.title}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Eye className="size-4" /> {listing.viewCount} views
              </span>
              <span className="inline-flex items-center gap-1">
                <Heart className="size-4" /> {listing.likeCount} saves
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="size-4" /> {listing.commentCount} questions
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {listing.status === "PUBLISHED" && (
              <Button variant="outline" asChild>
                <Link href={`/properties/${listing.id}`} target="_blank">
                  <ExternalLink /> View live
                </Link>
              </Button>
            )}
            {listing.status !== "ARCHIVED" && (
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm("Archive this listing? It will be taken off the marketplace.")) archive.mutate();
                }}
                disabled={archive.isPending}
              >
                <Archive /> Archive
              </Button>
            )}
            {editable && (
              <Button onClick={() => submit.mutate()} disabled={!canSubmit || submit.isPending}>
                <Send /> {submit.isPending ? "Submitting…" : "Submit for review"}
              </Button>
            )}
          </div>
        </div>
        <StatusBanner listing={listing} canSubmitListings={standing.data?.canSubmitListings !== false} />
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => router.replace(`${pathname}?tab=${v}`, { scroll: false })}
        className="space-y-6"
      >
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="media">
            Video tours {listing.videos.length > 0 && <span className="opacity-60">({listing.videos.length})</span>}
          </TabsTrigger>
          <TabsTrigger value="nearby">Nearby</TabsTrigger>
          <TabsTrigger value="neighbourhood">Neighbourhood</TabsTrigger>
          <TabsTrigger value="promote">Promote</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <DetailsTab listing={listing} editable={editable} onSaved={setListing} />
        </TabsContent>
        <TabsContent value="media">
          <MediaTab listing={listing} editable={editable} onSaved={setListing} />
        </TabsContent>
        <TabsContent value="nearby">
          <NearbyTab listing={listing} editable={editable} onSaved={setListing} />
        </TabsContent>
        <TabsContent value="neighbourhood">
          <NeighbourhoodTab listing={listing} editable={editable} onSaved={setListing} />
        </TabsContent>
        <TabsContent value="promote">
          <PromoteTab listing={listing} canFeature={standing.data?.canFeatureListings !== false} onPaid={() => refetch()} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatusBanner({ listing, canSubmitListings }: { listing: ListingDetail; canSubmitListings: boolean }) {
  const map: Record<string, { tone: string; text: React.ReactNode } | null> = {
    DRAFT: {
      tone: "border-border bg-muted/60 text-foreground",
      text:
        listing.videos.length === 0
          ? "Draft. Add at least one video tour, then submit for review."
          : canSubmitListings
            ? "Draft. When everything looks right, submit it for review."
            : "Draft. Your account is restricted, so it can't be submitted right now.",
    },
    PENDING_REVIEW: {
      tone: "border-gold/40 bg-warning-soft text-warning",
      text: "Pending verification. The Kejafy team is reviewing this listing. Editing is locked until they're done.",
    },
    REJECTED: {
      tone: "border-destructive/30 bg-destructive/5 text-destructive",
      text: (
        <>
          Rejected{listing.rejectionReason ? `: ${listing.rejectionReason}` : "."} Fix the issues and submit again.
        </>
      ),
    },
    PUBLISHED: {
      tone: "border-success/30 bg-success-soft text-success",
      text: `Live since ${formatDate(listing.publishedAt)}. To change details, archive it and create a new listing.`,
    },
    ARCHIVED: { tone: "border-border bg-muted/60 text-muted-foreground", text: "Archived. Not visible on the marketplace." },
  };
  const s = map[listing.status];
  if (!s) return null;
  return <div className={cn("rounded-2xl border px-4 py-3 text-sm", s.tone)}>{s.text}</div>;
}

type TabProps = { listing: ListingDetail; editable: boolean; onSaved: (l: ListingDetail) => void };

function DetailsTab({ listing, editable, onSaved }: TabProps) {
  const update = useMutation({
    mutationFn: (body: Parameters<typeof agentListingsService.update>[1]) => agentListingsService.update(listing.id, body),
    onSuccess: (l) => {
      onSaved(l);
      toast.success("Changes saved");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <ListingForm
      key={listing.updatedAt}
      initial={listing}
      disabled={!editable}
      submitLabel="Save changes"
      submitting={update.isPending}
      onSubmit={(v) => update.mutateAsync(v)}
    />
  );
}

function MediaTab({ listing, editable, onSaved }: TabProps) {
  const [progress, setProgress] = useState<string | null>(null);

  const add = async (file: File | undefined) => {
    if (!file) return;
    try {
      setProgress("Preparing video…");
      const { durationSeconds, thumbnail } = await inspectVideo(file);
      setProgress("Uploading video…");
      const videoUrl = await uploadFile(file, "LISTING_VIDEO");
      let thumbnailUrl: string | null = null;
      if (thumbnail) {
        setProgress("Uploading thumbnail…");
        thumbnailUrl = await uploadFile(thumbnail, "LISTING_PHOTO").catch(() => null);
      }
      setProgress("Attaching to listing…");
      const updated = await agentListingsService.addVideo(listing.id, { videoUrl, thumbnailUrl, durationSeconds });
      onSaved(updated);
      toast.success("Video added");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className="space-y-6">
      {editable && (
        <label
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-border bg-card p-10 text-center transition-colors hover:border-forest/50",
            progress && "pointer-events-none opacity-70",
          )}
        >
          {progress ? <Loader2 className="size-7 animate-spin text-forest-ink" /> : <Upload className="size-7 text-forest-ink" />}
          <p className="font-medium">{progress ?? "Upload a video tour"}</p>
          <p className="text-sm text-muted-foreground">MP4, MOV or WebM, up to 200 MB. Walk through every room, then show the outside and the street.</p>
          <input
            type="file"
            accept="video/mp4,video/quicktime,video/webm"
            className="hidden"
            disabled={!!progress}
            onChange={(e) => {
              add(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {listing.videos.length === 0 ? (
        <p className="text-sm text-muted-foreground">No videos yet. Listings need at least one video tour before review.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...listing.videos]
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((v, i) => (
              <div key={v.id} className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
                <video src={v.videoUrl} poster={v.thumbnailUrl ?? undefined} controls preload="metadata" className="aspect-video w-full bg-black" />
                <p className="flex items-center gap-1.5 px-4 py-3 text-sm text-muted-foreground">
                  <Film className="size-4" /> Video {i + 1}
                  {v.durationSeconds ? ` · ${Math.floor(v.durationSeconds / 60)}:${String(v.durationSeconds % 60).padStart(2, "0")}` : ""}
                </p>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function NearbyTab({ listing, editable, onSaved }: TabProps) {
  const [type, setType] = useState<AmenityType>("MATATU_STAGE");
  const [name, setName] = useState("");
  const [distance, setDistance] = useState("");
  const [walk, setWalk] = useState("");

  const add = useMutation({
    mutationFn: () =>
      agentListingsService.addAmenity(listing.id, {
        type,
        name: name.trim(),
        distanceKm: Number(distance),
        walkingMinutes: walk ? Number(walk) : null,
      }),
    onSuccess: (l) => {
      onSaved(l);
      setName("");
      setDistance("");
      setWalk("");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (amenityId: number) => agentListingsService.removeAmenity(listing.id, amenityId),
    onSuccess: onSaved,
    onError: (e) => toast.error(errorMessage(e)),
  });

  const valid = name.trim().length > 1 && Number(distance) > 0 && Number(distance) <= 100;

  return (
    <div className="space-y-6">
      {editable && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) add.mutate();
          }}
          className="grid gap-4 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_0.7fr_0.7fr_auto] lg:items-end"
        >
          <Field label="Type">
            <Select value={type} onValueChange={(v) => setType(v as AmenityType)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AMENITY_TYPES.map((a) => (
                  <SelectItem key={a} value={a}>
                    {humanize(a)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Name" htmlFor="am-name">
            <Input id="am-name" placeholder="e.g. Yaya Centre" value={name} maxLength={150} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Distance (km)" htmlFor="am-dist">
            <Input id="am-dist" type="number" step="0.1" min="0.1" max="100" value={distance} onChange={(e) => setDistance(e.target.value)} />
          </Field>
          <Field label="Walk (min)" htmlFor="am-walk">
            <Input id="am-walk" type="number" min="1" value={walk} onChange={(e) => setWalk(e.target.value)} />
          </Field>
          <Button type="submit" disabled={!valid || add.isPending}>
            <Plus /> Add
          </Button>
        </form>
      )}
      {listing.amenities.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No nearby places yet. Schools, hospitals, matatu stages and shops help buyers decide faster.
        </p>
      ) : (
        <AmenityList amenities={listing.amenities} onRemove={editable ? (amenityId) => remove.mutate(amenityId) : undefined} />
      )}
    </div>
  );
}

const ENV_FIELDS: { key: keyof UpdateEnvironmentProfileRequest; label: string; low: string; high: string }[] = [
  { key: "securityLevel", label: "Security", low: "Poor", high: "Excellent" },
  { key: "waterReliability", label: "Water reliability", low: "Rare", high: "Always on" },
  { key: "powerReliability", label: "Power reliability", low: "Frequent cuts", high: "Always on" },
  { key: "roadAccessQuality", label: "Road access", low: "Very poor", high: "Tarmac to the door" },
  { key: "noiseLevel", label: "Noise", low: "Very quiet", high: "Very noisy" },
  { key: "floodRiskLevel", label: "Flood risk", low: "Very low", high: "Very high" },
];

function NeighbourhoodTab({ listing, editable, onSaved }: TabProps) {
  const initial = listing.environmentProfile;
  const [values, setValues] = useState<UpdateEnvironmentProfileRequest>({
    noiseLevel: initial?.noiseLevel ?? null,
    floodRiskLevel: initial?.floodRiskLevel ?? null,
    roadAccessQuality: initial?.roadAccessQuality ?? null,
    securityLevel: initial?.securityLevel ?? null,
    waterReliability: initial?.waterReliability ?? null,
    powerReliability: initial?.powerReliability ?? null,
  });

  const save = useMutation({
    mutationFn: () => agentListingsService.updateEnvironment(listing.id, values),
    onSuccess: (l) => {
      onSaved(l);
      toast.success("Neighbourhood report saved");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-6 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
      <div>
        <h2 className="text-lg font-semibold">Neighbourhood report</h2>
        <p className="text-sm text-muted-foreground">
          Rate honestly. Buyers filter on these, and Kejafy may check them. Misleading reports can lead to strikes.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {ENV_FIELDS.map((f) => (
          <div key={f.key} className="space-y-2">
            <p className="text-sm font-medium">{f.label}</p>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={!editable}
                  onClick={() => setValues((v) => ({ ...v, [f.key]: v[f.key] === n ? null : n }))}
                  className={cn(
                    "h-10 flex-1 rounded-xl border text-sm font-medium transition-colors disabled:cursor-not-allowed",
                    values[f.key] === n ? "border-forest bg-forest text-white" : "border-border bg-white hover:border-forest/40",
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>1 · {f.low}</span>
              <span>5 · {f.high}</span>
            </div>
          </div>
        ))}
      </div>
      {editable && (
        <div className="flex justify-end">
          <Button onClick={() => save.mutate()} disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save report"}
          </Button>
        </div>
      )}
    </div>
  );
}

function PromoteTab({ listing, canFeature, onPaid }: { listing: ListingDetail; canFeature: boolean; onPaid: () => void }) {
  const packages = useFeaturedPackages();
  const profile = useQuery({ queryKey: authKeys.profile, queryFn: authService.profile });
  const [selected, setSelected] = useState<FeaturedPackage | null>(null);
  const onSucceeded = useCallback(() => onPaid(), [onPaid]);

  const eligible = listing.status === "PUBLISHED" && listing.verified && canFeature;
  const reason =
    listing.status !== "PUBLISHED"
      ? "Only live listings can be featured."
      : !listing.verified
        ? "Only verified listings can be featured. Verification is done by the Kejafy team after review."
        : !canFeature
          ? "Your account standing doesn't allow featuring right now."
          : null;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-forest-deep p-6 text-white sm:p-8">
        <Sparkles className="mb-3 size-6 text-gold" />
        <h2 className="text-xl font-semibold">Feature this listing</h2>
        <p className="mt-1 max-w-xl text-sm text-white/75">
          Featured listings appear first in the feed and search, and in the homepage strip.
        </p>
        {listing.featured && listing.featuredUntil && (
          <p className="mt-3 text-sm font-medium text-gold">Featured until {formatDate(listing.featuredUntil)}. Buying more adds days.</p>
        )}
      </div>
      {reason && <p className="rounded-2xl border border-border/70 bg-muted/60 px-4 py-3 text-sm text-muted-foreground">{reason}</p>}
      {packages.isPending ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packages.data?.map((p) => (
            <div key={p.code} className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-card">
              <p className="font-semibold">{p.name}</p>
              {p.description && <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>}
              <p className="mt-4 text-2xl font-semibold text-forest-ink">{formatPrice(p.price, p.currency)}</p>
              <p className="text-xs text-muted-foreground">{p.durationDays} days</p>
              <Button className="mt-5" disabled={!eligible} onClick={() => setSelected(p)}>
                Feature for {p.durationDays} days
              </Button>
            </div>
          ))}
        </div>
      )}
      {selected && (
        <MpesaPayDialog
          open={!!selected}
          onOpenChange={(o) => !o && setSelected(null)}
          title={`Feature for ${selected.durationDays} days`}
          description={`"${listing.title}" will be featured as soon as payment is confirmed.`}
          amount={selected.price}
          currency={selected.currency}
          defaultPhone={profile.data?.phoneNumber}
          initiate={(phone) => walletService.payFeatureMpesa(listing.id, selected.code, phone)}
          onSucceeded={onSucceeded}
        />
      )}
    </div>
  );
}
