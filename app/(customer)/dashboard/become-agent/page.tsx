import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { AgentApplicationPanel } from "@/components/forms/agent-application-form";

export const metadata: Metadata = { title: "Seller verification" };

export default function BecomeAgentPage() {
  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Verification"
        title="List property on Kejafy"
        description="Agents, property owners and developers verify their identity once. Approved sellers can publish listings, which our team reviews before they go live."
      />
      <AgentApplicationPanel />
    </div>
  );
}
