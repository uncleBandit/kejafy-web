"use client";

import Link from "next/link";
import { Heart, LayoutDashboard, LogOut, MessageSquare, ShieldCheck, Building2, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { homeFor, useAuth, useSignIn, useSignOut } from "@/hooks/use-auth";
import { initials } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";

export function UserMenu({ inverted = false }: { inverted?: boolean }) {
  const { user, isLoading } = useAuth();
  const signIn = useSignIn();
  const signOut = useSignOut();

  if (isLoading) return <Skeleton className="size-10 rounded-full" />;

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          className={inverted ? "hidden text-white hover:bg-white/10 hover:text-white sm:inline-flex" : "hidden sm:inline-flex"}
          asChild
        >
          <Link href="/login">Sign in</Link>
        </Button>
        <Button
          className={inverted ? "bg-gold text-forest-deep hover:bg-gold/90" : undefined}
          onClick={() => signIn("/dashboard")}
        >
          Get started
        </Button>
      </div>
    );
  }

  const name = `${user.firstName} ${user.lastName ?? ""}`.trim();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="rounded-full ring-offset-2 ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Account menu"
        >
          <Avatar className="size-10 border border-border">
            <AvatarFallback className="bg-forest text-sm font-medium text-white">{initials(name)}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-medium text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={homeFor(user.role)}>
            <LayoutDashboard /> Dashboard
          </Link>
        </DropdownMenuItem>
        {user.role === "AGENT" && (
          <DropdownMenuItem asChild>
            <Link href="/agent/dashboard/properties">
              <Building2 /> My listings
            </Link>
          </DropdownMenuItem>
        )}
        {user.role === "ADMIN" && (
          <DropdownMenuItem asChild>
            <Link href="/admin/dashboard">
              <ShieldCheck /> Admin
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link href="/dashboard/saved-properties">
            <Heart /> Saved properties
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={user.role === "AGENT" ? "/agent/dashboard/enquiries" : "/dashboard/enquiries"}>
            <MessageSquare /> Enquiries
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={user.role === "AGENT" ? "/agent/dashboard/profile" : "/dashboard/profile"}>
            <UserRound /> Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => signOut.mutate()}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
