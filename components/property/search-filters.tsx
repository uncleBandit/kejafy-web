"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LocateFixed, RotateCcw, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AMENITY_TYPES, PROPERTY_TYPE_LABELS, humanize } from "@/lib/format";
import { cn } from "@/lib/utils";

type Draft = Record<string, string>;

const FILTER_KEYS = [
  "purpose",
  "propertyType",
  "neighbourhood",
  "minPrice",
  "maxPrice",
  "minBedrooms",
  "minBathrooms",
  "minSecurityLevel",
  "minWaterReliability",
  "minPowerReliability",
  "maxFloodRiskLevel",
  "requireAmenityType",
  "lat",
  "lng",
  "radiusKm",
];

function draftFrom(params: URLSearchParams): Draft {
  const d: Draft = {};
  for (const key of FILTER_KEYS) {
    const v = params.get(key);
    if (v) d[key] = v;
  }
  return d;
}

/** Apply a filter draft to the current URL (keeps sort; resets nothing else). */
function useApplyFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (draft: Draft) => {
    const next = new URLSearchParams();
    const sort = params.get("sort");
    if (sort) next.set("sort", sort);
    for (const [k, v] of Object.entries(draft)) if (v) next.set(k, v);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
}

function Chips({
  value,
  options,
  onChange,
}: {
  value: string | undefined;
  options: { value: string; label: string }[];
  onChange: (v: string | undefined) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const active = (value ?? "") === o.value;
        return (
          <button
            key={o.value || "any"}
            type="button"
            onClick={() => onChange(o.value || undefined)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm transition-colors",
              active
                ? "border-forest bg-forest text-white"
                : "border-border bg-white text-foreground hover:border-forest/40",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const QUALITY = [
  { key: "minSecurityLevel", label: "Security at least" },
  { key: "minWaterReliability", label: "Water reliability at least" },
  { key: "minPowerReliability", label: "Power reliability at least" },
] as const;

const SCALE = [
  { value: "", label: "Any" },
  { value: "3", label: "Fair" },
  { value: "4", label: "Good" },
  { value: "5", label: "Excellent" },
];

function FilterFields({ draft, set }: { draft: Draft; set: (k: string, v: string | undefined) => void }) {
  const [locating, setLocating] = useState(false);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Your browser can't share location.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set("lat", pos.coords.latitude.toFixed(6));
        set("lng", pos.coords.longitude.toFixed(6));
        if (!draft.radiusKm) set("radiusKm", "5");
        setLocating(false);
      },
      () => {
        toast.error("We couldn't get your location.");
        setLocating(false);
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <Label>Looking to</Label>
        <Chips
          value={draft.purpose}
          onChange={(v) => set("purpose", v)}
          options={[
            { value: "", label: "Any" },
            { value: "FOR_RENT", label: "Rent" },
            { value: "FOR_SALE", label: "Buy" },
          ]}
        />
      </div>

      <div className="space-y-2.5">
        <Label htmlFor="f-neighbourhood">Neighbourhood</Label>
        <Input
          id="f-neighbourhood"
          placeholder="e.g. Kilimani"
          value={draft.neighbourhood ?? ""}
          onChange={(e) => set("neighbourhood", e.target.value || undefined)}
        />
      </div>

      <div className="space-y-2.5">
        <Label>Near me</Label>
        {draft.lat && draft.lng ? (
          <div className="space-y-2">
            <Select value={draft.radiusKm ?? "5"} onValueChange={(v) => set("radiusKm", v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["1", "2", "5", "10", "20", "50"].map((r) => (
                  <SelectItem key={r} value={r}>
                    Within {r} km
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              className="text-xs font-medium text-muted-foreground hover:text-destructive"
              onClick={() => {
                set("lat", undefined);
                set("lng", undefined);
                set("radiusKm", undefined);
              }}
            >
              Clear location
            </button>
          </div>
        ) : (
          <Button type="button" variant="outline" className="w-full" onClick={useMyLocation} disabled={locating}>
            <LocateFixed /> {locating ? "Locating…" : "Use my location"}
          </Button>
        )}
      </div>

      <div className="space-y-2.5">
        <Label>Property type</Label>
        <Select value={draft.propertyType ?? "ANY"} onValueChange={(v) => set("propertyType", v === "ANY" ? undefined : v)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ANY">Any type</SelectItem>
            {Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2.5">
        <Label>Price (KES)</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            inputMode="numeric"
            placeholder="Min"
            value={draft.minPrice ?? ""}
            onChange={(e) => set("minPrice", e.target.value.replace(/\D/g, "") || undefined)}
          />
          <Input
            inputMode="numeric"
            placeholder="Max"
            value={draft.maxPrice ?? ""}
            onChange={(e) => set("maxPrice", e.target.value.replace(/\D/g, "") || undefined)}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <Label>Bedrooms</Label>
        <Chips
          value={draft.minBedrooms}
          onChange={(v) => set("minBedrooms", v)}
          options={[
            { value: "", label: "Any" },
            { value: "1", label: "1+" },
            { value: "2", label: "2+" },
            { value: "3", label: "3+" },
            { value: "4", label: "4+" },
          ]}
        />
      </div>

      <div className="space-y-2.5">
        <Label>Bathrooms</Label>
        <Chips
          value={draft.minBathrooms}
          onChange={(v) => set("minBathrooms", v)}
          options={[
            { value: "", label: "Any" },
            { value: "1", label: "1+" },
            { value: "2", label: "2+" },
            { value: "3", label: "3+" },
          ]}
        />
      </div>

      <div className="space-y-4 rounded-2xl bg-accent/60 p-4">
        <p className="text-sm font-semibold text-forest-ink">Neighbourhood quality</p>
        {QUALITY.map((q) => (
          <div key={q.key} className="space-y-2">
            <Label className="text-xs text-muted-foreground">{q.label}</Label>
            <Chips value={draft[q.key]} onChange={(v) => set(q.key, v)} options={SCALE} />
          </div>
        ))}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Flood risk no higher than</Label>
          <Chips
            value={draft.maxFloodRiskLevel}
            onChange={(v) => set("maxFloodRiskLevel", v)}
            options={[
              { value: "", label: "Any" },
              { value: "1", label: "Very low" },
              { value: "2", label: "Low" },
              { value: "3", label: "Moderate" },
            ]}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <Label>Must be near</Label>
        <Select
          value={draft.requireAmenityType ?? "ANY"}
          onValueChange={(v) => set("requireAmenityType", v === "ANY" ? undefined : v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ANY">No requirement</SelectItem>
            {AMENITY_TYPES.filter((a) => a !== "OTHER").map((a) => (
              <SelectItem key={a} value={a}>
                {humanize(a)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

type FiltersProps = { mode: "panel" | "sheet"; className?: string };

export function SearchFilters(props: FiltersProps) {
  // Remount when the URL changes elsewhere (hero search, back button) so the
  // draft always starts from the current filters.
  const params = useSearchParams();
  return <SearchFiltersInner key={params.toString()} {...props} />;
}

function SearchFiltersInner({ mode, className }: FiltersProps) {
  const params = useSearchParams();
  const apply = useApplyFilters();
  const [draft, setDraft] = useState<Draft>(() => draftFrom(params));
  const [open, setOpen] = useState(false);

  const set = (key: string, value: string | undefined) =>
    setDraft((d) => {
      const next = { ...d };
      if (value === undefined || value === "") delete next[key];
      else next[key] = value;
      return next;
    });

  const activeCount = Object.keys(draftFrom(params)).filter((k) => !["lng", "radiusKm"].includes(k)).length;

  const actions = (
    <div className="flex gap-2">
      <Button
        variant="outline"
        className="flex-1"
        onClick={() => {
          setDraft({});
          apply({});
          setOpen(false);
        }}
      >
        <RotateCcw /> Reset
      </Button>
      <Button
        className="flex-1"
        onClick={() => {
          apply(draft);
          setOpen(false);
        }}
      >
        Show results
      </Button>
    </div>
  );

  if (mode === "panel") {
    return (
      <aside className={cn("hidden lg:block", className)}>
        <div className="sticky top-24 space-y-6 rounded-2xl border border-border/70 bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Filters</h2>
            {activeCount > 0 && <span className="text-xs text-muted-foreground">{activeCount} active</span>}
          </div>
          <FilterFields draft={draft} set={set} />
          {actions}
        </div>
      </aside>
    );
  }

  return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="lg:hidden">
            <SlidersHorizontal /> Filters{activeCount > 0 ? ` (${activeCount})` : ""}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-full overflow-y-auto sm:max-w-sm">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <div className="space-y-6 px-4 pb-6">
            <FilterFields draft={draft} set={set} />
            {actions}
          </div>
        </SheetContent>
      </Sheet>
  );
}

export function SortSelect() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const hasCentre = params.get("lat") && params.get("lng");
  return (
    <Select
      value={params.get("sort") ?? "NEWEST"}
      onValueChange={(v) => {
        const next = new URLSearchParams(params.toString());
        if (v === "NEWEST") next.delete("sort");
        else next.set("sort", v);
        router.replace(`${pathname}?${next.toString()}`, { scroll: false });
      }}
    >
      <SelectTrigger className="w-44" aria-label="Sort">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="NEWEST">Newest first</SelectItem>
        <SelectItem value="PRICE_ASC">Price: low to high</SelectItem>
        <SelectItem value="PRICE_DESC">Price: high to low</SelectItem>
        {hasCentre && <SelectItem value="DISTANCE">Nearest first</SelectItem>}
      </SelectContent>
    </Select>
  );
}
