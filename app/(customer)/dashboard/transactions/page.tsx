import type { Metadata } from "next";
import { Receipt } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Transactions" };

// kejafy-api only exposes a per-payment status lookup, not a history list,
// so there is nothing to list yet.

const COLUMNS = ["Date", "Description", "Type", "Status", "Amount"];

export default function TransactionsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Transactions"
        title="Transaction history"
        description="Every wallet top-up, allocation and payment, with its status."
      />
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
        <div className="hidden grid-cols-5 gap-4 border-b border-border/70 bg-muted/50 px-5 py-3 text-xs font-medium text-muted-foreground sm:grid">
          {COLUMNS.map((c) => (
            <span key={c} className={c === "Amount" ? "text-right" : ""}>
              {c}
            </span>
          ))}
        </div>
        <EmptyState
          icon={Receipt}
          title="No transactions yet"
          description="Transactions will appear here once the Kejafy wallet launches. You haven't been charged for anything."
          className="rounded-none border-0"
        />
      </div>
    </div>
  );
}
