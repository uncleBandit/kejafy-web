"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Building2, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyListings } from "@/hooks/use-agent";
import { STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import type { ListingStatus } from "@/types";
import { ListingRow } from "./listing-row";

const TABS: (ListingStatus | "ALL")[] = ["ALL", "PUBLISHED", "PENDING_REVIEW", "DRAFT", "REJECTED", "ARCHIVED"];

export function AgentListings() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = (params.get("status") as ListingStatus | null) ?? "ALL";
  const { data, isPending, error, refetch } = useMyListings();

  const all = data?.content ?? [];
  const visible = status === "ALL" ? all : all.filter((l) => l.status === status);
  const count = (s: ListingStatus | "ALL") => (s === "ALL" ? all.length : all.filter((l) => l.status === s).length);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Listings"
        title="My listings"
        description="Create, edit and track your properties. Listings go live after Kejafy reviews them."
        actions={
          <Button asChild>
            <Link href="/agent/dashboard/properties/new">
              <PlusCircle /> New listing
            </Link>
          </Button>
        }
      />

      <div className="flex gap-1 overflow-x-auto rounded-full border border-border/70 bg-card p-1 shadow-card">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => router.replace(t === "ALL" ? pathname : `${pathname}?status=${t}`, { scroll: false })}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              status === t ? "bg-forest text-white" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {t === "ALL" ? "All" : STATUS_LABELS[t]}
            {!isPending && <span className="ml-1.5 opacity-60">{count(t)}</span>}
          </button>
        ))}
      </div>

      {isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={status === "ALL" ? "You haven't listed anything yet" : `No ${STATUS_LABELS[status as ListingStatus].toLowerCase()} listings`}
          action={
            status === "ALL" ? (
              <Button asChild>
                <Link href="/agent/dashboard/properties/new">Create your first listing</Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {visible.map((l) => (
            <ListingRow key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
