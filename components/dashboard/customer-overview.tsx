"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Heart, MessageSquare, Settings2, Sparkles, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, StatCard } from "@/components/ui/page-header";
import { PropertyGrid } from "@/components/property/property-card";
import { authKeys, useAuth } from "@/hooks/use-auth";
import { useHydrated } from "@/hooks/use-hydrated";
import { ApiError } from "@/services/api";
import { authService } from "@/services/auth";
import { propertiesService } from "@/services/properties";
import { useSavedStore } from "@/stores/saved-store";
import type { HomePreferences, ListingSearchFilter } from "@/types";
import { useEnquiries } from "./enquiries";

export function usePreferences() {
  return useQuery({ queryKey: authKeys.preferences, queryFn: authService.preferences });
}

export function useAgentApplication() {
  return useQuery({
    queryKey: authKeys.application,
    queryFn: async () => {
      try {
        return await authService.myAgentApplication();
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      }
    },
  });
}

function filterFromPreferences(p: HomePreferences): ListingSearchFilter {
  return {
    purpose: p.intent === "RENT" ? "FOR_RENT" : p.intent ? "FOR_SALE" : undefined,
    neighbourhood: p.neighbourhood ?? undefined,
    propertyType: p.propertyTypes.length === 1 ? p.propertyTypes[0] : undefined,
    minPrice: p.minPrice ?? undefined,
    maxPrice: p.maxPrice ?? undefined,
    minBedrooms: p.minBedrooms ?? undefined,
  };
}

function toQueryString(filter: ListingSearchFilter) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(filter)) if (v !== undefined && v !== null) params.set(k, String(v));
  return params.toString();
}

export function CustomerOverview() {
  const { user } = useAuth();
  const hydrated = useHydrated();
  const savedCount = useSavedStore((s) => Object.keys(s.items).length);
  const enquiries = useEnquiries();
  const prefs = usePreferences();
  const application = useAgentApplication();

  const matchFilter = prefs.data?.saved ? filterFromPreferences(prefs.data) : null;
  const matches = useQuery({
    queryKey: ["listings", "matches", matchFilter],
    queryFn: () => propertiesService.search({ ...matchFilter!, size: 6 }),
    enabled: !!matchFilter,
  });

  const unread = enquiries.data?.content.reduce((n, c) => n + c.unreadCount, 0) ?? 0;
  const appStatus = application.data?.status;

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Overview"
        title={`Habari, ${user?.firstName ?? "there"}`}
        description="Your saved homes, conversations and matches in one place."
        actions={
          <Button asChild>
            <Link href="/properties">
              Explore properties <ArrowRight />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Saved properties" value={hydrated ? savedCount : "—"} icon={<Heart className="size-5" />} hint="On this device" />
        <StatCard
          label="Enquiries"
          value={enquiries.data?.totalElements ?? "—"}
          icon={<MessageSquare className="size-5" />}
          hint={unread > 0 ? `${unread} unread` : "All caught up"}
        />
        <StatCard
          label="Preferences"
          value={prefs.data?.saved ? "Set" : "Not set"}
          icon={<Settings2 className="size-5" />}
          hint={prefs.data?.saved ? "Used for your matches" : "Set them to get matches"}
        />
        <StatCard
          label="Account verification"
          tone="forest"
          value={
            user?.role === "AGENT" ? "Seller" : appStatus === "PENDING" ? "In review" : appStatus === "REJECTED" ? "Rejected" : "Buyer"
          }
          icon={<UserCheck className="size-5" />}
          hint={user?.role === "AGENT" ? "Verified to list property" : "Apply to list property"}
        />
      </div>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Sparkles className="size-5 text-gold" /> Matches for you
            </h2>
            <p className="text-sm text-muted-foreground">Properties that fit your saved home preferences.</p>
          </div>
          {matchFilter && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/properties?${toQueryString(matchFilter)}`}>See all</Link>
            </Button>
          )}
        </div>
        {prefs.isPending ? (
          <PropertyGrid loading skeletons={3} />
        ) : !matchFilter ? (
          <EmptyState
            icon={Settings2}
            title="Tell us what you're looking for"
            description="Set your budget, area and property type, and we'll match you with properties as they're listed."
            action={
              <Button asChild>
                <Link href="/dashboard/profile#preferences">Set preferences</Link>
              </Button>
            }
          />
        ) : matches.data?.content.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No matches right now"
            description="Nothing fits your preferences yet. New listings are checked against them as they go live."
            action={
              <Button variant="outline" asChild>
                <Link href="/dashboard/profile#preferences">Adjust preferences</Link>
              </Button>
            }
          />
        ) : (
          <PropertyGrid listings={matches.data?.content} loading={matches.isPending} skeletons={3} />
        )}
      </section>
    </div>
  );
}
