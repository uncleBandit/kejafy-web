import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8", className)}>
      <rect width="32" height="32" rx="9" className="fill-forest" />
      <path d="M8 15.5 16 9l8 6.5V23a1 1 0 0 1-1 1h-4.5v-5h-5v5H9a1 1 0 0 1-1-1z" className="fill-white" />
      <circle cx="23.5" cy="9.5" r="3" className="fill-gold" />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Kejafy home">
      <LogoMark />
      <span
        className={cn(
          "text-xl font-semibold tracking-tight",
          inverted ? "text-white" : "text-foreground",
        )}
      >
        keja<span className={inverted ? "text-mint-bright" : "text-forest-ink"}>fy</span>
      </span>
    </Link>
  );
}
