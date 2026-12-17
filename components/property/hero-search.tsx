"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PROPERTY_TYPE_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ListingPurpose, PropertyType } from "@/types";

const BUDGETS = [
  { value: "20000", label: "Up to KES 20K" },
  { value: "50000", label: "Up to KES 50K" },
  { value: "100000", label: "Up to KES 100K" },
  { value: "5000000", label: "Up to KES 5M" },
  { value: "15000000", label: "Up to KES 15M" },
  { value: "50000000", label: "Up to KES 50M" },
];

export function HeroSearch({ className }: { className?: string }) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<ListingPurpose>("FOR_RENT");
  const [neighbourhood, setNeighbourhood] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType | "ANY">("ANY");
  const [maxPrice, setMaxPrice] = useState("ANY");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ purpose });
    if (neighbourhood.trim()) params.set("neighbourhood", neighbourhood.trim());
    if (propertyType !== "ANY") params.set("propertyType", propertyType);
    if (maxPrice !== "ANY") params.set("maxPrice", maxPrice);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <form onSubmit={submit} className={cn("rounded-3xl bg-white p-3 shadow-lift", className)}>
      <div className="mb-3 flex gap-1 px-1 pt-1">
        {(["FOR_RENT", "FOR_SALE"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPurpose(p)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              purpose === p ? "bg-forest text-white" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {p === "FOR_RENT" ? "Rent" : "Buy"}
          </button>
        ))}
      </div>
      <div className="grid gap-2 md:grid-cols-[1.5fr_1fr_1fr_auto]">
        <label className="flex h-12 items-center gap-2 rounded-2xl bg-muted/70 px-4">
          <MapPin className="size-4 shrink-0 text-forest-ink" />
          <span className="sr-only">Neighbourhood</span>
          <input
            value={neighbourhood}
            onChange={(e) => setNeighbourhood(e.target.value)}
            placeholder="Kilimani, Westlands, Ruaka…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
        <Select value={propertyType} onValueChange={(v) => setPropertyType(v as PropertyType | "ANY")}>
          <SelectTrigger className="!h-12 w-full rounded-2xl border-0 bg-muted/70 px-4" aria-label="Property type">
            <SelectValue placeholder="Property type" />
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
        <Select value={maxPrice} onValueChange={setMaxPrice}>
          <SelectTrigger className="!h-12 w-full rounded-2xl border-0 bg-muted/70 px-4" aria-label="Budget">
            <SelectValue placeholder="Budget" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ANY">Any budget</SelectItem>
            {BUDGETS.map((b) => (
              <SelectItem key={b.value} value={b.value}>
                {b.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" size="lg" className="h-12 rounded-2xl">
          <Search /> Search
        </Button>
      </div>
    </form>
  );
}
