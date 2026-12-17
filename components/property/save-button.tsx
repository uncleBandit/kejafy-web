"use client";

import { Heart } from "lucide-react";
import { useSaveProperty } from "@/hooks/use-save-property";
import { cn } from "@/lib/utils";
import type { ListingFeedItem } from "@/types";

export function SaveButton({
  listing,
  className,
  variant = "overlay",
}: {
  listing: ListingFeedItem;
  className?: string;
  variant?: "overlay" | "inline";
}) {
  const { isSaved, toggle, isPending } = useSaveProperty(listing);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      disabled={isPending}
      aria-pressed={isSaved}
      aria-label={isSaved ? "Remove from saved" : "Save property"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full transition-all disabled:opacity-60",
        variant === "overlay"
          ? "size-9 bg-white/90 text-forest-ink shadow-sm backdrop-blur hover:scale-105 hover:bg-white"
          : "h-10 border border-border bg-white px-4 text-sm font-medium text-forest-ink hover:bg-muted",
        className,
      )}
    >
      <Heart className={cn("size-4.5", isSaved && "fill-[#e5484d] text-[#e5484d]")} />
      {variant === "inline" && (isSaved ? "Saved" : "Save")}
    </button>
  );
}
