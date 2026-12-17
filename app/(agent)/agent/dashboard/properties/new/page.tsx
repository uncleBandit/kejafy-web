"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { ListingForm } from "@/components/forms/listing-form";
import { PageHeader } from "@/components/ui/page-header";
import { agentKeys, useMembership, useStanding } from "@/hooks/use-agent";
import { errorMessage } from "@/services/api";
import { agentListingsService } from "@/services/properties";
import type { CreateListingRequest } from "@/types";

export default function NewListingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const standing = useStanding();
  const membership = useMembership();

  const create = useMutation({
    mutationFn: (body: CreateListingRequest) => agentListingsService.create(body),
    onSuccess: (listing) => {
      queryClient.invalidateQueries({ queryKey: agentKeys.listings });
      toast.success("Draft saved. Now add a video tour.");
      router.push(`/agent/dashboard/properties/${listing.id}?tab=media`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const blocked = standing.data && !standing.data.canSubmitListings;
  const m = membership.data;
  const atLimit = m && m.listingLimit != null && m.activeListings >= m.listingLimit;

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        eyebrow="New listing"
        title="List a property"
        description="Start with the details. You'll add video and neighbourhood info next, then submit for review."
      />
      {blocked && (
        <Notice>Your account is restricted, so you can save drafts but can&apos;t submit them for review right now.</Notice>
      )}
      {atLimit && (
        <Notice>
          You&apos;re using all {m!.listingLimit} listings on your plan. You can still draft, but you&apos;ll need to{" "}
          <Link href="/agent/dashboard/billing" className="font-medium underline">
            upgrade
          </Link>{" "}
          or archive a listing before this one can go live.
        </Notice>
      )}
      <ListingForm
        submitLabel="Save draft & continue"
        submitting={create.isPending}
        onSubmit={(values) => create.mutateAsync(values)}
      />
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-4 text-sm text-forest-ink">
      <AlertTriangle className="size-5 shrink-0 text-gold-deep" />
      <p>{children}</p>
    </div>
  );
}
