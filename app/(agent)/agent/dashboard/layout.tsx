import { Suspense, type ReactNode } from "react";
import { AgentShell } from "@/components/dashboard/shells";
import { ShellFallback } from "@/components/dashboard/shell-fallback";

export default function AgentDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AgentShell>{children}</AgentShell>
    </Suspense>
  );
}
