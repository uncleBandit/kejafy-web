import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDownLeft, Clock, Info, Layers, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Wallet" };

// kejafy-api has no wallet endpoints yet. This page lays out what the wallet
// will show and says plainly that it isn't live, rather than inventing
// balances. Wire it to services/wallet.ts once the API exposes a wallet.

const TILES = [
  { label: "Available balance", icon: Wallet, note: "Ready to use on Kejafy" },
  { label: "Purchased or earned", icon: ArrowDownLeft, note: "Everything added to your wallet" },
  { label: "Allocated to opportunities", icon: Layers, note: "Committed to properties you've backed" },
  { label: "Pending", icon: Clock, note: "Payments still confirming" },
];

export default function WalletPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Wallet"
        title="Your Kejafy wallet"
        description="Track credits you've bought or earned, what's allocated to property opportunities, and what's pending."
      />

      <div className="flex gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-5 text-sm text-forest-ink">
        <Info className="size-5 shrink-0 text-gold-deep" />
        <div>
          <p className="font-semibold">The wallet isn&apos;t available yet.</p>
          <p className="mt-1 text-forest-ink/80">
            We&apos;re building it now. Nothing has been charged and there&apos;s no balance to show. When it launches,
            this page will show your real balance and every movement in it.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Wallet preview">
        {TILES.map((t, i) => (
          <div
            key={t.label}
            className={
              i === 0
                ? "rounded-2xl border border-forest-deep bg-forest-deep p-5 text-white shadow-card"
                : "rounded-2xl border border-border/70 bg-card p-5 shadow-card"
            }
          >
            <div className="flex items-center justify-between">
              <p className={i === 0 ? "text-sm text-white/70" : "text-sm text-muted-foreground"}>{t.label}</p>
              <t.icon className={i === 0 ? "size-5 text-gold" : "size-5 text-forest-ink"} />
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight opacity-40">—</p>
            <p className={i === 0 ? "mt-1 text-xs text-white/60" : "mt-1 text-xs text-muted-foreground"}>{t.note}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-card">
        <h2 className="font-semibold">Good to know</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Wallet credits are for use on Kejafy. They aren&apos;t a bank account or a deposit, and they don&apos;t earn interest.</li>
          <li>Never send money to a seller outside Kejafy to &ldquo;reserve&rdquo; a property.</li>
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/transactions">Transaction history</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/contact">Questions? Contact us</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
