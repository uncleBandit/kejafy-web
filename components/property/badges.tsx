import { BadgeCheck, Clock, Sparkles, XCircle, Archive, FileEdit } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { STATUS_LABELS, VERIFICATION_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ListingStatus, VerificationLevel } from "@/types";

export function VerifiedBadge({
  level,
  className,
  compact = false,
}: {
  level?: VerificationLevel | null;
  className?: string;
  compact?: boolean;
}) {
  const label = level ? VERIFICATION_LABELS[level] : "Verified";
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success",
            className,
          )}
        >
          <BadgeCheck className="size-3.5" />
          {compact || !level ? "Verified" : `Verified · ${label}`}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {level ? `Kejafy checked this listing: ${label.toLowerCase()}.` : "Kejafy has verified this listing."}
      </TooltipContent>
    </Tooltip>
  );
}

export function FeaturedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-forest-deep",
        className,
      )}
    >
      <Sparkles className="size-3.5" />
      Featured
    </span>
  );
}

const STATUS_STYLES: Record<ListingStatus, { className: string; icon: typeof Clock }> = {
  DRAFT: { className: "bg-muted text-muted-foreground", icon: FileEdit },
  PENDING_REVIEW: { className: "bg-warning-soft text-warning", icon: Clock },
  PUBLISHED: { className: "bg-success-soft text-success", icon: BadgeCheck },
  REJECTED: { className: "bg-destructive/10 text-destructive", icon: XCircle },
  ARCHIVED: { className: "bg-muted text-muted-foreground", icon: Archive },
};

export function StatusBadge({ status, className }: { status: ListingStatus; className?: string }) {
  const { className: style, icon: Icon } = STATUS_STYLES[status];
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium", style, className)}
    >
      <Icon className="size-3.5" />
      {STATUS_LABELS[status]}
    </span>
  );
}
