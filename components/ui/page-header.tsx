import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="space-y-1.5">
        {eyebrow && <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "forest" | "gold";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 shadow-card",
        tone === "default" && "border-border/70 bg-card",
        tone === "forest" && "border-forest bg-forest text-white",
        tone === "gold" && "border-gold/40 bg-gold-soft",
      )}
    >
      <div className="flex items-center justify-between">
        <p className={cn("text-sm", tone === "forest" ? "text-white/70" : "text-muted-foreground")}>{label}</p>
        {icon && <span className={cn(tone === "forest" ? "text-gold" : "text-forest-ink")}>{icon}</span>}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      {hint && (
        <p className={cn("mt-1 text-xs", tone === "forest" ? "text-white/60" : "text-muted-foreground")}>{hint}</p>
      )}
    </div>
  );
}
