import type { Metadata } from "next";
import { AdminConsole } from "@/components/dashboard/admin-console";

export const metadata: Metadata = { title: "Admin · Moderation" };

export default function AdminDashboardPage() {
  return <AdminConsole />;
}
