"use client";

import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { agentKeys, useMembership } from "@/hooks/use-agent";
import { authKeys } from "@/hooks/use-auth";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { walletService } from "@/services/wallet";
import type { SellerPlan } from "@/types";
import { MpesaPayDialog } from "./mpesa-pay";

export function BillingView() {
  const queryClient = useQueryClient();
  const { data: m, isPending, error, refetch } = useMembership();
  const profile = useQuery({ queryKey: authKeys.profile, queryFn: authService.profile });
  const [plan, setPlan] = useState<SellerPlan | null>(null);

  const onSucceeded = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: agentKeys.membership });
  }, [queryClient]);

  if (isPending) return <Skeleton className="h-96 rounded-3xl" />;
  if (error || !m) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  const limit = m.listingLimit;
  const pct = limit ? Math.min(100, Math.round((m.activeListings / limit) * 100)) : 0;
  const plans = [...m.plans].filter((p) => p.active).sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Billing"
        title="Plan & billing"
        description="Your plan sets how many listings you can have live at once. Payments are by M-Pesa."
      />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-3xl bg-forest-deep p-6 text-white shadow-card sm:p-8">
          <p className="text-sm text-white/70">Current plan</p>
          <p className="mt-1 text-3xl font-semibold">
            {m.freePeriodActive ? "Launch offer" : m.active ? m.planName : "Free tier"}
          </p>
          <p className="mt-1 text-sm text-white/70">
            {m.freePeriodActive && m.freePeriodEndsAt
              ? `Free for everyone until ${formatDate(m.freePeriodEndsAt)}`
              : m.active && m.expiresAt
                ? `Active until ${formatDate(m.expiresAt)}`
                : `${m.freeListingLimit} free listings`}
          </p>
          <div className="mt-6">
            <div className="flex justify-between text-sm">
              <span>Active listings</span>
              <span className="font-medium">
                {m.activeListings} / {limit ?? "∞"}
              </span>
            </div>
            {limit ? (
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
              </div>
            ) : null}
          </div>
        </div>
        {m.freePeriodActive && (
          <div className="flex gap-4 rounded-3xl border border-gold/40 bg-gold-soft p-6">
            <Gift className="size-6 shrink-0 text-gold-deep" />
            <div className="text-sm text-forest-ink">
              <p className="font-semibold">You&apos;re on the launch offer</p>
              <p className="mt-1 text-forest-ink/80">
                Listing is free during the launch period. Plans become available when it ends.
              </p>
            </div>
          </div>
        )}
      </div>

      <section className="space-y-5">
        <h2 className="text-xl font-semibold">Plans</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((p, i) => {
            const current = m.active && m.plan === p.code;
            const highlight = i === 1;
            return (
              <div
                key={p.code}
                className={cn(
                  "flex flex-col rounded-3xl border bg-card p-6 shadow-card",
                  highlight ? "border-gold ring-1 ring-gold" : "border-border/70",
                )}
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{p.name}</p>
                  {current && <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">Current</span>}
                  {!current && highlight && <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-medium text-gold-deep">Popular</span>}
                </div>
                <p className="mt-4 text-3xl font-semibold tracking-tight text-forest-ink">
                  {formatPrice(p.price, p.currency)}
                  <span className="text-sm font-normal text-muted-foreground">
                    {" "}
                    / {p.durationMonths === 1 ? "month" : `${p.durationMonths} months`}
                  </span>
                </p>
                {p.description && <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>}
                <ul className="mt-5 space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="size-4 text-success" />
                    {p.unlimitedListings ? "Unlimited live listings" : `Up to ${p.listingLimit} live listings`}
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-4 text-success" /> Enquiry inbox and listing stats
                  </li>
                </ul>
                <Button
                  className="mt-6"
                  variant={highlight ? "default" : "outline"}
                  disabled={!m.canBuyPlans}
                  onClick={() => setPlan(p)}
                >
                  {current ? "Renew" : "Choose plan"}
                </Button>
              </div>
            );
          })}
        </div>
        {!m.canBuyPlans && (
          <p className="text-sm text-muted-foreground">Plans can be bought once the launch offer ends.</p>
        )}
      </section>

      {plan && (
        <MpesaPayDialog
          open={!!plan}
          onOpenChange={(o) => !o && setPlan(null)}
          title={`${plan.name} plan`}
          description={`${plan.unlimitedListings ? "Unlimited" : plan.listingLimit} live listings for ${plan.durationMonths} month${plan.durationMonths === 1 ? "" : "s"}.`}
          amount={plan.price}
          currency={plan.currency}
          defaultPhone={profile.data?.phoneNumber}
          initiate={(phone) => walletService.payPlanMpesa(plan.code, phone)}
          onSucceeded={onSucceeded}
        />
      )}
    </div>
  );
}
