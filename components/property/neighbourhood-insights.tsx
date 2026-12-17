import {
  Car,
  Droplets,
  GraduationCap,
  HeartPulse,
  Landmark,
  Bus,
  ShieldCheck,
  ShoppingBag,
  Trees,
  UtensilsCrossed,
  Volume2,
  Waves,
  Zap,
  Fuel,
  Church,
  MapPin,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { humanize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AmenityCategory, EnvironmentProfile, ListingAmenity } from "@/types";

// Scores are 1-5. For noise and flood risk lower is better; for the rest higher is better.
const METRICS: {
  key: keyof Omit<EnvironmentProfile, "source" | "assessedAt">;
  label: string;
  icon: LucideIcon;
  lowerIsBetter?: boolean;
  words: [string, string, string, string, string];
}[] = [
  { key: "securityLevel", label: "Security", icon: ShieldCheck, words: ["Poor", "Fair", "Good", "Very good", "Excellent"] },
  { key: "waterReliability", label: "Water supply", icon: Droplets, words: ["Rare", "Patchy", "Mostly reliable", "Reliable", "Always on"] },
  { key: "powerReliability", label: "Power supply", icon: Zap, words: ["Rare", "Patchy", "Mostly reliable", "Reliable", "Always on"] },
  { key: "roadAccessQuality", label: "Road access", icon: Car, words: ["Very poor", "Poor", "Fair", "Good", "Tarmac to the door"] },
  { key: "noiseLevel", label: "Noise", icon: Volume2, lowerIsBetter: true, words: ["Very quiet", "Quiet", "Moderate", "Busy", "Very noisy"] },
  { key: "floodRiskLevel", label: "Flood risk", icon: Waves, lowerIsBetter: true, words: ["Very low", "Low", "Moderate", "High", "Very high"] },
];

export function EnvironmentScores({ profile }: { profile: EnvironmentProfile }) {
  const rows = METRICS.filter((m) => profile[m.key] != null);
  if (rows.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map((m) => {
          const value = profile[m.key] as number;
          const goodness = m.lowerIsBetter ? 6 - value : value;
          return (
            <div key={m.key} className="rounded-xl border border-border/70 bg-white p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-2 font-medium">
                  <m.icon className="size-4 text-forest-ink" /> {m.label}
                </span>
                <span className="text-muted-foreground">{m.words[value - 1]}</span>
              </div>
              <div className="mt-3 flex gap-1" aria-label={`${m.label}: ${value} out of 5`}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 flex-1 rounded-full",
                      i <= goodness ? (goodness >= 4 ? "bg-success" : goodness >= 3 ? "bg-gold" : "bg-[#e5484d]") : "bg-muted",
                    )}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        {profile.source === "ADMIN_ASSESSED"
          ? "Assessed by the Kejafy team."
          : "Reported by the seller and not yet checked by Kejafy."}
      </p>
    </div>
  );
}

const CATEGORY_ICONS: Record<AmenityCategory, LucideIcon> = {
  EDUCATION: GraduationCap,
  HEALTHCARE: HeartPulse,
  TRANSPORT: Bus,
  SHOPPING: ShoppingBag,
  SECURITY: ShieldCheck,
  RECREATION: Trees,
  FINANCIAL: Landmark,
  WORSHIP: Church,
  DINING: UtensilsCrossed,
  FUEL: Fuel,
  OTHER: MapPin,
};

export function AmenityList({
  amenities,
  onRemove,
}: {
  amenities: ListingAmenity[];
  onRemove?: (id: number) => void;
}) {
  const sorted = [...amenities].sort((a, b) => Number(a.distanceKm) - Number(b.distanceKm));
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {sorted.map((a) => {
        const Icon = CATEGORY_ICONS[a.category] ?? MapPin;
        return (
          <li key={a.id} className="flex items-center gap-3 rounded-xl border border-border/70 bg-white px-4 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-forest-ink">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{a.name}</p>
              <p className="text-xs text-muted-foreground">
                {humanize(a.type)} · {Number(a.distanceKm).toFixed(1)} km
                {a.walkingMinutes ? ` · ${a.walkingMinutes} min walk` : ""}
              </p>
            </div>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(a.id)}
                className="text-xs font-medium text-destructive hover:underline"
              >
                Remove
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
