"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { Lock, Menu, ShieldX } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/navigation/logo";
import { UserMenu } from "@/components/navigation/user-menu";
import { homeFor, useAuth, useSignIn } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Match only the exact path (for section roots like /dashboard). */
  exact?: boolean;
}

function NavLinks({ items, title }: { items: NavItem[]; title: string }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1" aria-label={title}>
      <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{title}</p>
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-forest text-white" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <item.icon className={cn("size-4.5", active && "text-white")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({
  title,
  nav,
  roles,
  footer,
  children,
}: {
  title: string;
  nav: NavItem[];
  /** Roles allowed in this area; omit to allow any signed-in user. */
  roles?: UserRole[];
  footer?: ReactNode;
  children: ReactNode;
}) {
  const sidebar = (
    <div className="flex h-full flex-col gap-8 p-4">
      <NavLinks items={nav} title={title} />
      {footer && <div className="mt-auto">{footer}</div>}
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="border-b border-border/70">
                  <SheetTitle className="sr-only">Navigation</SheetTitle>
                  <Logo />
                </SheetHeader>
                {sidebar}
              </SheetContent>
            </Sheet>
            <Logo />
            <span className="hidden rounded-full bg-gold-soft px-2.5 py-1 text-xs font-medium text-gold-deep sm:inline">
              {title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="hidden sm:inline-flex" asChild>
              <Link href="/properties">Browse properties</Link>
            </Button>
            <UserMenu />
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-border/70 bg-card lg:block">
          <div className="sticky top-16">{sidebar}</div>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-8 lg:px-10">
          <RoleGate roles={roles}>{children}</RoleGate>
        </main>
      </div>
    </div>
  );
}

function RoleGate({ roles, children }: { roles?: UserRole[]; children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const signIn = useSignIn();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <GateCard
        icon={<Lock className="size-5" />}
        title="Sign in to continue"
        body="Your dashboard is private. Sign in with Google to see it."
        action={<Button onClick={() => signIn()}>Sign in with Google</Button>}
      />
    );
  }

  if (roles && !roles.includes(user.role)) {
    const isSellerArea = roles.includes("AGENT");
    return (
      <GateCard
        icon={<ShieldX className="size-5" />}
        title={isSellerArea ? "This area is for verified sellers" : "You don't have access to this area"}
        body={
          isSellerArea
            ? "Apply to become a verified agent, owner or developer to list properties on Kejafy."
            : "Head back to your own dashboard."
        }
        action={
          <div className="flex flex-wrap justify-center gap-2">
            {isSellerArea && (
              <Button asChild>
                <Link href="/dashboard/become-agent">Apply to list property</Link>
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link href={homeFor(user.role)}>Go to my dashboard</Link>
            </Button>
          </div>
        }
      />
    );
  }

  return <>{children}</>;
}

function GateCard({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action: ReactNode }) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-3xl border border-border/70 bg-card p-8 text-center shadow-card">
      <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-accent text-forest-ink">{icon}</span>
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      <div className="mt-6">{action}</div>
    </div>
  );
}
