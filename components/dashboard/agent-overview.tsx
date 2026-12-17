"use client";

import Link from "next/link";
import { ArrowRight, Building2, Eye, Heart, MessageSquare, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, StatCard } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useMembership, useMyListings } from "@/hooks/use-agent";
import { formatDate, STATUS_LABELS } from "@/lib/format";
import type { ListingStatus } from "@/types";
import { useEnquiries } from "./enquiries";
import { ListingRow } from "./listing-row";
import { StandingCard } from "./standing-card";

const STATUS_ORDER: ListingStatus[] = ["PUBLISHED", "PENDING_REVIEW", "DRAFT", "REJECTED", "ARCHIVED"];

export function AgentOverview() {
  const { user } = useAuth();
  const listings = useMyListings();
  const membership = useMembership();
  const enquiries = useEnquiries();

  const all = listings.data?.content ?? [];
  const sum = (k: "viewCount" | "likeCount" | "commentCount") => all.reduce((n, l) => n + Number(l[k] ?? 0), 0);
  const byStatus = STATUS_ORDER.map((s) => ({ status: s, count: all.filter((l) => l.status === s).length }));
  const unread = enquiries.data?.content.reduce((n, c) => n + c.unreadCount, 0) ?? 0;
  const needsAction = all.filter((l) => l.status === "REJECTED" || l.status === "DRAFT");

  const m = membership.data;
  const limit = m?.listingLimit;
  const usedPct = limit ? Math.min(100, Math.round(((m?.activeListings ?? 0) / limit) * 100)) : 0;

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Seller dashboard"
        title={`Welcome back, ${user?.firstName ?? ""}`}
        description="How your listings are doing, and what needs your attention."
        actions={
          <Button asChild>
            <Link href="/agent/dashboard/properties/new">
              <PlusCircle /> New listing
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tone="forest"
          label="Live listings"
          value={listings.isPending ? "—" : all.filter((l) => l.status === "PUBLISHED").length}
          icon={<Building2 className="size-5" />}
          hint={`${all.length} in total`}
        />
        <StatCard label="Views" value={listings.isPending ? "—" : sum("viewCount").toLocaleString()} icon={<Eye className="size-5" />} hint="Across all listings" />
        <StatCard label="Saves" value={listings.isPending ? "—" : sum("likeCount").toLocaleString()} icon={<Heart className="size-5" />} hint="Interested customers" />
        <StatCard
          label="Enquiries"
          value={enquiries.data?.totalElements ?? "—"}
          icon={<MessageSquare className="size-5" />}
          hint={unread > 0 ? `${unread} unread` : "All caught up"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-card">
            <h2 className="mb-4 font-semibold">Listings by status</h2>
            {listings.isPending ? (
              <Skeleton className="h-16" />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {byStatus.map((s) => (
                  <Link
                    key={s.status}
                    href={`/agent/dashboard/properties?status=${s.status}`}
                    className="rounded-xl bg-muted/60 p-3 transition-colors hover:bg-muted"
                  >
                    <p className="text-2xl font-semibold">{s.count}</p>
                    <p className="text-xs text-muted-foreground">{STATUS_LABELS[s.status]}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Needs your attention</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/agent/dashboard/properties">
                  All listings <ArrowRight />
                </Link>
              </Button>
            </div>
            {listings.isPending ? (
              <Skeleton className="h-24 rounded-2xl" />
            ) : needsAction.length === 0 ? (
              <EmptyState
                icon={Building2}
                title={all.length === 0 ? "No listings yet" : "Nothing needs fixing"}
                description={
                  all.length === 0
                    ? "Create your first listing. Add a video tour and pin the location, then submit it for review."
                    : "Drafts and rejected listings will show up here."
                }
                action={
                  all.length === 0 ? (
                    <Button asChild>
                      <Link href="/agent/dashboard/properties/new">Create a listing</Link>
                    </Button>
                  ) : undefined
                }
                className="py-10"
              />
            ) : (
              <div className="space-y-3">
                {needsAction.slice(0, 4).map((l) => (
                  <ListingRow key={l.id} listing={l} />
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <StandingCard />
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-card">
            <p className="text-sm text-muted-foreground">Your plan</p>
            {membership.isPending ? (
              <Skeleton className="mt-2 h-16" />
            ) : m ? (
              <>
                <p className="text-lg font-semibold">
                  {m.freePeriodActive ? "Launch offer (free)" : m.active ? m.planName : "Free tier"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {m.activeListings} of {limit ?? "unlimited"} active listings used
                  {m.freePeriodActive && m.freePeriodEndsAt ? ` · free until ${formatDate(m.freePeriodEndsAt)}` : ""}
                  {!m.freePeriodActive && m.active && m.expiresAt ? ` · renews ${formatDate(m.expiresAt)}` : ""}
                </p>
                {limit ? (
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${usedPct}%` }} />
                  </div>
                ) : null}
                <Button variant="outline" size="sm" className="mt-4" asChild>
                  <Link href="/agent/dashboard/billing">Manage plan</Link>
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
