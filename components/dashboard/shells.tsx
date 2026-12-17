"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Building2,
  CreditCard,
  Flag,
  Heart,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Receipt,
  ShieldCheck,
  UserRound,
  UserCheck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { DashboardShell, type NavItem } from "./dashboard-shell";

const CUSTOMER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/saved-properties", label: "Saved properties", icon: Heart },
  { href: "/dashboard/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/dashboard/wallet", label: "Wallet", icon: Wallet },
  { href: "/dashboard/transactions", label: "Transactions", icon: Receipt },
  { href: "/dashboard/profile", label: "Profile & preferences", icon: UserRound },
  { href: "/dashboard/become-agent", label: "Seller verification", icon: UserCheck },
];

const AGENT_NAV: NavItem[] = [
  { href: "/agent/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/agent/dashboard/properties", label: "My listings", icon: Building2 },
  { href: "/agent/dashboard/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/agent/dashboard/billing", label: "Plan & billing", icon: CreditCard },
  { href: "/agent/dashboard/profile", label: "Profile & standing", icon: UserRound },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin/dashboard", label: "Moderation", icon: ShieldCheck, exact: true },
];

export function CustomerShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <DashboardShell
      title="My Kejafy"
      nav={CUSTOMER_NAV}
      footer={
        user?.role === "AGENT" ? (
          <Button variant="outline" className="w-full" asChild>
            <Link href="/agent/dashboard">Go to seller dashboard</Link>
          </Button>
        ) : null
      }
    >
      {children}
    </DashboardShell>
  );
}

export function AgentShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      title="Seller"
      nav={AGENT_NAV}
      roles={["AGENT"]}
      footer={
        <Button className="w-full" asChild>
          <Link href="/agent/dashboard/properties/new">
            <PlusCircle /> New listing
          </Link>
        </Button>
      }
    >
      {children}
    </DashboardShell>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <DashboardShell
      title="Admin"
      nav={ADMIN_NAV}
      roles={["ADMIN"]}
      footer={
        <p className="flex items-start gap-2 px-3 text-xs text-muted-foreground">
          <Flag className="mt-0.5 size-3.5 shrink-0" /> Plans, featured packages and seller strikes are managed from the
          Android admin tools for now.
        </p>
      }
    >
      {children}
    </DashboardShell>
  );
}
