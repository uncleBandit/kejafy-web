"use client";

import { AlertTriangle, Ban, ShieldCheck, ShieldAlert } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useStanding } from "@/hooks/use-agent";
import { formatDate, humanize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SellerStanding } from "@/types";

const STANDING: Record<SellerStanding, { label: string; className: string; icon: typeof ShieldCheck; body: string }> = {
  GOOD: { label: "Good standing", className: "bg-success-soft text-success", icon: ShieldCheck, body: "No active strikes. Keep it up." },
  WARNING: { label: "Warning", className: "bg-warning-soft text-warning", icon: AlertTriangle, body: "You have an active strike. More could restrict your account." },
  RESTRICTED: { label: "Restricted", className: "bg-destructive/10 text-destructive", icon: ShieldAlert, body: "You can't submit or feature listings until strikes expire." },
  SUSPENDED: { label: "Suspended", className: "bg-destructive/10 text-destructive", icon: Ban, body: "Your listings are hidden. Contact support to appeal." },
};

export function StandingCard({ detailed = false }: { detailed?: boolean }) {
  const { data, isPending } = useStanding();
  if (isPending) return <Skeleton className="h-36 rounded-2xl" />;
  if (!data) return null;
  const s = STANDING[data.standing];

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-card">
      <div className="flex items-start gap-4">
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", s.className)}>
          <s.icon className="size-5" />
        </span>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">Account standing</p>
          <p className="text-lg font-semibold">{s.label}</p>
          <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
          {data.standing !== "SUSPENDED" && data.activeStrikes > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              {data.activeStrikes} active strike{data.activeStrikes === 1 ? "" : "s"}
              {data.strikesUntilRestricted > 0 ? ` · ${data.strikesUntilRestricted} more until restricted` : ""}
            </p>
          )}
        </div>
      </div>
      {detailed && data.strikes.length > 0 && (
        <ul className="mt-5 divide-y divide-border/70 border-t border-border/70">
          {data.strikes.map((st) => (
            <li key={st.id} className="flex items-start justify-between gap-4 py-3 text-sm">
              <div>
                <p className="font-medium">{humanize(st.reason)}</p>
                {st.notes && <p className="text-muted-foreground">{st.notes}</p>}
                <p className="text-xs text-muted-foreground">
                  Issued {formatDate(st.createdAt)}
                  {st.expiresAt ? ` · expires ${formatDate(st.expiresAt)}` : ""}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-xs",
                  st.active ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground",
                )}
              >
                {st.liftedAt ? "Lifted" : st.active ? "Active" : "Expired"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
