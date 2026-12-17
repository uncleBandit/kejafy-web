"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, CheckCircle2, ExternalLink, FileText, Flag, Inbox, UserCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { Label } from "@/components/ui/label";
import { PageHeader, StatCard } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { PropertyMedia } from "@/components/property/property-media";
import {
  EVIDENCE_LABELS,
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  REPORT_REASON_LABELS,
  SELLER_TYPE_LABELS,
  VERIFICATION_LABELS,
  formatDate,
  formatPrice,
  formatRelative,
  listingCover,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { adminService } from "@/services/admin";
import type { ListingDetail, VerificationEvidence, VerificationLevel } from "@/types";

const keys = {
  pending: ["admin", "pending-listings"] as const,
  applications: ["admin", "applications"] as const,
  reports: ["admin", "reports"] as const,
  flagged: ["admin", "flagged"] as const,
};

function useAdminMutation<TArgs>(fn: (args: TArgs) => Promise<unknown>, invalidate: readonly unknown[], success: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invalidate });
      toast.success(success);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
}

export function AdminConsole() {
  const pending = useQuery({ queryKey: keys.pending, queryFn: () => adminService.pendingListings({ size: 50 }) });
  const applications = useQuery({ queryKey: keys.applications, queryFn: () => adminService.pendingApplications({ size: 50 }) });
  const reports = useQuery({ queryKey: keys.reports, queryFn: () => adminService.pendingReports({ size: 50 }) });
  const flagged = useQuery({ queryKey: keys.flagged, queryFn: () => adminService.flaggedListings({ size: 50 }) });

  const count = (q: { data?: { totalElements: number } }) => q.data?.totalElements ?? "—";

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Admin"
        title="Moderation"
        description="Review listings and sellers before they reach customers, and act on reports."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="forest" label="Listings to review" value={count(pending)} icon={<Inbox className="size-5" />} />
        <StatCard label="Seller applications" value={count(applications)} icon={<UserCheck className="size-5" />} />
        <StatCard label="Open reports" value={count(reports)} icon={<Flag className="size-5" />} />
        <StatCard tone="gold" label="Auto-flagged listings" value={count(flagged)} icon={<XCircle className="size-5" />} />
      </div>

      <Tabs defaultValue="listings" className="space-y-6">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="listings">Listings</TabsTrigger>
          <TabsTrigger value="applications">Seller applications</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="flagged">Flagged</TabsTrigger>
        </TabsList>
        <TabsContent value="listings">
          <PendingListings query={pending} />
        </TabsContent>
        <TabsContent value="applications">
          <Applications query={applications} />
        </TabsContent>
        <TabsContent value="reports">
          <Reports query={reports} />
        </TabsContent>
        <TabsContent value="flagged">
          <Flagged query={flagged} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

type Q<T> = { data?: { content: T[] }; isPending: boolean; error: unknown; refetch: () => unknown };

function ListState<T>({ query, empty, children }: { query: Q<T>; empty: string; children: (items: T[]) => React.ReactNode }) {
  if (query.isPending) return <Skeleton className="h-48 rounded-2xl" />;
  if (query.error) return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />;
  const items = query.data?.content ?? [];
  if (items.length === 0) return <EmptyState icon={CheckCircle2} title="All clear" description={empty} />;
  return <div className="space-y-4">{children(items)}</div>;
}

function ListingSummary({ l }: { l: ListingDetail }) {
  return (
    <div className="flex gap-4">
      <PropertyMedia src={listingCover(l)} alt="" seed={l.id} className="aspect-[4/3] w-36 shrink-0 rounded-xl" />
      <div className="min-w-0 space-y-1">
        <p className="font-semibold">{l.title}</p>
        <p className="text-sm text-muted-foreground">
          {formatPrice(l.priceAmount, l.priceCurrency)} · {PURPOSE_LABELS[l.purpose]} · {PROPERTY_TYPE_LABELS[l.propertyType]} ·{" "}
          {l.neighbourhood}
        </p>
        <p className="text-sm text-muted-foreground">
          By <Link href={`/sellers/${l.agentId}`} className="font-medium text-forest-ink hover:underline">{l.agentName}</Link>
          {l.agentPhone ? ` · ${l.agentPhone}` : ""} · {l.videos.length} video{l.videos.length === 1 ? "" : "s"} · updated{" "}
          {formatRelative(l.updatedAt)}
        </p>
        <p className="line-clamp-2 text-sm text-foreground/80">{l.description}</p>
      </div>
    </div>
  );
}

function PendingListings({ query }: { query: Q<ListingDetail> }) {
  const approve = useAdminMutation((id: number) => adminService.approveListing(id), keys.pending, "Listing approved and published");
  const [rejecting, setRejecting] = useState<ListingDetail | null>(null);
  const [verifying, setVerifying] = useState<ListingDetail | null>(null);
  const reject = useAdminMutation(
    ({ id, reason }: { id: number; reason: string }) => adminService.rejectListing(id, reason || undefined),
    keys.pending,
    "Listing rejected",
  );

  return (
    <>
      <ListState query={query} empty="No listings are waiting for review.">
        {(items) =>
          items.map((l) => (
            <div key={l.id} className="space-y-4 rounded-2xl border border-border/70 bg-card p-4 shadow-card">
              <ListingSummary l={l} />
              <div className="flex flex-wrap justify-end gap-2 border-t border-border/70 pt-4">
                {l.videos[0] && (
                  <Button variant="ghost" size="sm" asChild>
                    <a href={l.videos[0].videoUrl} target="_blank" rel="noreferrer">
                      <ExternalLink /> Watch video
                    </a>
                  </Button>
                )}
                <Button variant="destructive" size="sm" onClick={() => setRejecting(l)}>
                  Reject
                </Button>
                <Button variant="outline" size="sm" onClick={() => approve.mutate(l.id)} disabled={approve.isPending}>
                  Approve
                </Button>
                <Button
                  size="sm"
                  onClick={async () => {
                    const ok = await approve.mutateAsync(l.id).then(
                      () => true,
                      () => false,
                    );
                    if (ok) setVerifying(l);
                  }}
                >
                  <BadgeCheck /> Approve & verify
                </Button>
              </div>
            </div>
          ))
        }
      </ListState>
      <ReasonDialog
        open={!!rejecting}
        title="Reject listing"
        description="The seller will see this reason and can fix the listing and resubmit."
        confirmLabel="Reject listing"
        onClose={() => setRejecting(null)}
        onConfirm={(reason) => rejecting && reject.mutateAsync({ id: rejecting.id, reason }).then(() => setRejecting(null))}
      />
      {verifying && <VerifyDialog listing={verifying} onClose={() => setVerifying(null)} />}
    </>
  );
}

function VerifyDialog({ listing, onClose }: { listing: ListingDetail; onClose: () => void }) {
  const [level, setLevel] = useState<VerificationLevel>("DOCUMENTS_CHECKED");
  const [evidence, setEvidence] = useState<VerificationEvidence[]>([]);
  const [notes, setNotes] = useState("");
  const verify = useAdminMutation(
    () => adminService.verifyListing(listing.id, { level, evidence, notes: notes || undefined }),
    ["admin"],
    "Listing verified",
  );

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Verify &ldquo;{listing.title}&rdquo;</DialogTitle>
          <DialogDescription>Record what you checked. This is kept in the listing&apos;s verification history.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label>Level</Label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(VERIFICATION_LABELS) as VerificationLevel[]).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevel(lv)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-sm",
                  level === lv ? "border-forest bg-accent font-medium text-forest-ink" : "border-border",
                )}
              >
                {VERIFICATION_LABELS[lv]}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Evidence</Label>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(EVIDENCE_LABELS) as VerificationEvidence[]).map((ev) => (
              <label key={ev} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={evidence.includes(ev)}
                  onCheckedChange={(c) => setEvidence((e) => (c ? [...e, ev] : e.filter((x) => x !== ev)))}
                />
                {EVIDENCE_LABELS[ev]}
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="v-notes">Notes</Label>
          <Textarea id="v-notes" value={notes} maxLength={2000} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Skip for now
          </Button>
          <Button disabled={evidence.length === 0 || verify.isPending} onClick={() => verify.mutateAsync(undefined).then(onClose)}>
            Verify listing
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DocLink({ refValue, label }: { refValue: string | null; label: string }) {
  if (!refValue) return null;
  return (
    <a
      href={adminService.privateFileUrl(refValue)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
    >
      <FileText className="size-3.5" /> {label}
    </a>
  );
}

function Applications({ query }: { query: Q<import("@/types").AgentApplication> }) {
  const approve = useAdminMutation((id: number) => adminService.approveApplication(id), keys.applications, "Seller approved");
  const reject = useAdminMutation(
    ({ id, reason }: { id: number; reason: string }) => adminService.rejectApplication(id, reason || undefined),
    keys.applications,
    "Application rejected",
  );
  const [rejecting, setRejecting] = useState<number | null>(null);

  return (
    <>
      <ListState query={query} empty="No seller applications are waiting.">
        {(items) =>
          items.map((a) => (
            <div key={a.id} className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-card md:flex-row md:items-center">
              <div className="flex-1 space-y-1">
                <p className="font-semibold">{a.applicantName}</p>
                <p className="text-sm text-muted-foreground">
                  {a.sellerType ? SELLER_TYPE_LABELS[a.sellerType] : "Seller"} · ID {a.idNumber} · submitted {formatDate(a.submittedAt)}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <DocLink refValue={a.idDocumentFrontUrl} label="ID front" />
                  <DocLink refValue={a.idDocumentBackUrl} label="ID back" />
                  <DocLink refValue={a.selfieUrl} label="Selfie" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="destructive" size="sm" onClick={() => setRejecting(a.id)}>
                  Reject
                </Button>
                <Button size="sm" onClick={() => approve.mutate(a.id)} disabled={approve.isPending}>
                  Approve seller
                </Button>
              </div>
            </div>
          ))
        }
      </ListState>
      <ReasonDialog
        open={rejecting !== null}
        title="Reject application"
        description="The applicant will see this reason."
        confirmLabel="Reject"
        onClose={() => setRejecting(null)}
        onConfirm={(reason) => rejecting !== null && reject.mutateAsync({ id: rejecting, reason }).then(() => setRejecting(null))}
      />
    </>
  );
}

function Reports({ query }: { query: Q<import("@/types").Report> }) {
  const review = useAdminMutation(
    (args: { id: number; status: "ACTION_TAKEN" | "DISMISSED"; takeDownListing: boolean }) =>
      adminService.reviewReport(args.id, { status: args.status, takeDownListing: args.takeDownListing }),
    ["admin"],
    "Report resolved",
  );

  return (
    <ListState query={query} empty="No open reports.">
      {(items) =>
        items.map((r) => (
          <div key={r.id} className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
                {REPORT_REASON_LABELS[r.reason]}
              </span>
              <span className="text-xs text-muted-foreground">
                by {r.reporterName} · {formatRelative(r.createdAt)}
              </span>
            </div>
            <p className="text-sm">
              {r.targetType === "LISTING" ? (
                <>
                  Listing:{" "}
                  <Link href={`/properties/${r.reportedListingId}`} target="_blank" className="font-medium text-forest-ink hover:underline">
                    {r.reportedListingTitle ?? `#${r.reportedListingId}`}
                  </Link>
                </>
              ) : (
                <>
                  Seller:{" "}
                  <Link href={`/sellers/${r.reportedAgentId}`} target="_blank" className="font-medium text-forest-ink hover:underline">
                    {r.reportedAgentName}
                  </Link>
                </>
              )}
            </p>
            {r.details && <p className="rounded-xl bg-muted/60 p-3 text-sm">{r.details}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => review.mutate({ id: r.id, status: "DISMISSED", takeDownListing: false })}>
                Dismiss
              </Button>
              <Button variant="secondary" size="sm" onClick={() => review.mutate({ id: r.id, status: "ACTION_TAKEN", takeDownListing: false })}>
                Uphold
              </Button>
              {r.targetType === "LISTING" && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => review.mutate({ id: r.id, status: "ACTION_TAKEN", takeDownListing: true })}
                >
                  Uphold & take down
                </Button>
              )}
            </div>
          </div>
        ))
      }
    </ListState>
  );
}

function Flagged({ query }: { query: Q<ListingDetail> }) {
  const archive = useAdminMutation((id: number) => adminService.archiveListing(id), keys.flagged, "Listing taken down");
  return (
    <ListState query={query} empty="No listings have been auto-flagged.">
      {(items) =>
        items.map((l) => (
          <div key={l.id} className="space-y-4 rounded-2xl border border-gold/40 bg-card p-4 shadow-card">
            <ListingSummary l={l} />
            <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-4">
              <span className="text-sm text-muted-foreground">{l.reportCount} reports</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/properties/${l.id}`} target="_blank">
                    <ExternalLink /> Open
                  </Link>
                </Button>
                <Button variant="destructive" size="sm" onClick={() => archive.mutate(l.id)}>
                  Take down
                </Button>
              </div>
            </div>
          </div>
        ))
      }
    </ListState>
  );
}

function ReasonDialog({
  open,
  title,
  description,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: (reason: string) => unknown;
}) {
  const [reason, setReason] = useState("");
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          setReason("");
          onClose();
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Textarea value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => onConfirm(reason.trim())}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
