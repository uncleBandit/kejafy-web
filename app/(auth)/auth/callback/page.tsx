import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthCallback } from "@/components/forms/auth-callback";

export const metadata: Metadata = { title: "Signing in" };

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<p className="text-center text-muted-foreground">Signing you in…</p>}>
      <AuthCallback />
    </Suspense>
  );
}
