import { Suspense } from "react";
import { SellerProfileView } from "@/components/property/seller-profile-view";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerPage({ params }: PageProps<"/sellers/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="container-page py-10">
          <Skeleton className="h-40 rounded-3xl" />
        </div>
      }
    >
      {params.then(({ id }) => (
        <SellerProfileView id={id} />
      ))}
    </Suspense>
  );
}
