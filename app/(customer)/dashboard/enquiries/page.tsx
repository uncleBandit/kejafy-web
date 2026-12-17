import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { EnquiryList } from "@/components/dashboard/enquiries";

export const metadata: Metadata = { title: "Enquiries" };

export default function CustomerEnquiriesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Enquiries"
        title="Your conversations"
        description="Messages with sellers about properties you're interested in."
      />
      <EnquiryList
        basePath="/dashboard/enquiries"
        emptyAction={
          <Button asChild>
            <Link href="/properties">Find a property to enquire about</Link>
          </Button>
        }
      />
    </div>
  );
}
