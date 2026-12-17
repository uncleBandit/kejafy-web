import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { AuthErrorMessage } from "@/components/forms/auth-callback";
import { GoogleButton } from "@/components/forms/google-button";

export const metadata: Metadata = { title: "Sign-in problem" };

export default function AuthErrorPage() {
  return (
    <div className="space-y-6">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-5" />
      </span>
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Sign-in didn&apos;t work</h1>
        <Suspense fallback={<p className="text-muted-foreground">Google sign-in didn&apos;t complete.</p>}>
          <AuthErrorMessage />
        </Suspense>
      </div>
      <GoogleButton label="signin_with" />
      <p className="text-center text-sm text-muted-foreground">
        Need help?{" "}
        <Link href="/contact" className="font-medium text-forest-ink hover:underline">
          Contact support
        </Link>
      </p>
    </div>
  );
}
