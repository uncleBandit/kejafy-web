import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/dashboard/shells";
import { ShellFallback } from "@/components/dashboard/shell-fallback";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
