import { Suspense } from "react";
import { PropertyDetailView } from "@/components/property/property-detail-view";
import { Skeleton } from "@/components/ui/skeleton";

export default function PropertyPage({ params }: PageProps<"/properties/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          <Skeleton className="aspect-video rounded-3xl" />
        </div>
      }
    >
      {params.then(({ id }) => (
        <PropertyDetailView id={id} />
      ))}
    </Suspense>
  );
}
