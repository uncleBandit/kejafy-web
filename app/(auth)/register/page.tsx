import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { RegisterChooser } from "@/components/forms/register-chooser";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Join Kejafy</h1>
        <p className="text-muted-foreground">Free for home seekers. One account works on the web and the Android app.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-80 rounded-2xl" />}>
        <RegisterChooser />
      </Suspense>

      <p className="text-center text-xs text-muted-foreground">
        By continuing you agree to use Kejafy honestly. Fake listings and upfront-payment requests get accounts
        suspended.
      </p>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-forest-ink hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
