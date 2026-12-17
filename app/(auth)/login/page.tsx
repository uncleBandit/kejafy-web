import Link from "next/link";
import type { Metadata } from "next";
import { GoogleButton } from "@/components/forms/google-button";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground">Sign in to see prices and locations, save homes and message sellers.</p>
      </div>

      <GoogleButton />

      <div className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
        Kejafy uses your Google account to sign you in, so there&apos;s no separate password to remember or leak. We
        only receive your name and email.
      </div>

      <p className="text-center text-sm text-muted-foreground">
        New to Kejafy?{" "}
        <Link href="/register" className="font-medium text-forest-ink hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
