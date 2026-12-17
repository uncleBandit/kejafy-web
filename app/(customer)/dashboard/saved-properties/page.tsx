"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { PropertyGrid } from "@/components/property/property-card";
import { useHydrated } from "@/hooks/use-hydrated";
import { useSavedStore } from "@/stores/saved-store";

export default function SavedPropertiesPage() {
  const hydrated = useHydrated();
  const items = useSavedStore((s) => s.items);
  const listings = Object.values(items).sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Saved"
        title="Saved properties"
        description="Homes you've saved. Sellers can see how many people saved their listing, but not who."
      />
      {!hydrated ? (
        <PropertyGrid loading skeletons={3} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet"
          description="Tap the heart on any property to keep it here for later."
          action={
            <Button asChild>
              <Link href="/properties">Explore properties</Link>
            </Button>
          }
        />
      ) : (
        <PropertyGrid listings={listings} />
      )}
    </div>
  );
}
