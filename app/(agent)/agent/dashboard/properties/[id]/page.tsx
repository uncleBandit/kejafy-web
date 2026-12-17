import { Suspense } from "react";
import type { Metadata } from "next";
import { ListingManager } from "@/components/dashboard/listing-manager";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Manage listing" };

export default function ManageListingPage({ params }: PageProps<"/agent/dashboard/properties/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[70dvh] rounded-3xl" />}>
      {params.then(({ id }) => (
        <ListingManager id={id} />
      ))}
    </Suspense>
  );
}
