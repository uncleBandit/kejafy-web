"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export function SellerPublicLink() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <Button variant="outline" asChild>
      <Link href={`/sellers/${user.id}`}>
        <ExternalLink /> View public profile
      </Link>
    </Button>
  );
}
