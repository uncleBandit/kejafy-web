import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { EnquiryList } from "@/components/dashboard/enquiries";

export const metadata: Metadata = { title: "Enquiries" };

export default function AgentEnquiriesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Enquiries"
        title="Customer enquiries"
        description="Conversations from people interested in your listings. Quick replies win viewings."
      />
      <EnquiryList basePath="/agent/dashboard/enquiries" />
    </div>
  );
}
