"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth, useSignIn } from "@/hooks/use-auth";
import { REPORT_REASON_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { propertiesService } from "@/services/properties";
import type { ReportReason } from "@/types";

export function ReportDialog({ listingId, className }: { listingId: number; className?: string }) {
  const { isSignedIn } = useAuth();
  const signIn = useSignIn();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");

  const report = useMutation({
    mutationFn: () => propertiesService.reportListing(listingId, reason!, details.trim() || undefined),
    onSuccess: () => {
      toast.success("Thanks. Our trust team will review this listing.");
      setOpen(false);
      setReason(null);
      setDetails("");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          onClick={(e) => {
            if (!isSignedIn) {
              e.preventDefault();
              signIn();
            }
          }}
          className={cn(
            "inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-destructive",
            className,
          )}
        >
          <Flag className="size-4" /> Report this listing
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report this listing</DialogTitle>
          <DialogDescription>
            Reports are confidential. Listings that get several reports are hidden while we investigate.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {(Object.keys(REPORT_REASON_LABELS) as ReportReason[]).map((r) => (
            <label
              key={r}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm transition-colors",
                reason === r ? "border-forest bg-accent" : "border-border hover:bg-muted/60",
              )}
            >
              <input
                type="radio"
                name="reason"
                value={r}
                checked={reason === r}
                onChange={() => setReason(r)}
                className="accent-primary"
              />
              {REPORT_REASON_LABELS[r]}
            </label>
          ))}
        </div>
        <div className="space-y-2">
          <Label htmlFor="report-details">Anything else we should know? (optional)</Label>
          <Textarea
            id="report-details"
            value={details}
            maxLength={1000}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="e.g. The agent asked for a viewing fee via M-Pesa."
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="destructive" disabled={!reason || report.isPending} onClick={() => report.mutate()}>
            {report.isPending ? "Sending…" : "Send report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
