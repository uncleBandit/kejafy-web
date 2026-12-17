import type { Metadata } from "next";
import { AgentOverview } from "@/components/dashboard/agent-overview";

export const metadata: Metadata = { title: "Seller dashboard" };

export default function AgentDashboardPage() {
  return <AgentOverview />;
}
