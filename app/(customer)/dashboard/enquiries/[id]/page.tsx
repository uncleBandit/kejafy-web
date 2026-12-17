import { Suspense } from "react";
import { EnquiryThread } from "@/components/dashboard/enquiries";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomerEnquiryPage({ params }: PageProps<"/dashboard/enquiries/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-[70dvh] max-w-3xl rounded-3xl" />}>
      {params.then(({ id }) => (
        <EnquiryThread id={id} backHref="/dashboard/enquiries" />
      ))}
    </Suspense>
  );
}
