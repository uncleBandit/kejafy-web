import { Suspense, type ReactNode } from "react";
import { CustomerShell } from "@/components/dashboard/shells";
import { ShellFallback } from "@/components/dashboard/shell-fallback";

export default function CustomerDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <CustomerShell>{children}</CustomerShell>
    </Suspense>
  );
}
