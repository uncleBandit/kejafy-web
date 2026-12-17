import Link from "next/link";
import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/components/forms/google-button";

export const metadata: Metadata = { title: "Can't sign in?" };

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-8">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-forest-ink">
        <KeyRound className="size-5" />
      </span>
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Can&apos;t sign in?</h1>
        <p className="text-muted-foreground">
          Kejafy doesn&apos;t keep passwords. You sign in with your Google account, so access is recovered through
          Google.
        </p>
      </div>

      <ol className="space-y-3 text-sm">
        <li className="rounded-2xl border border-border/70 bg-card p-4">
          <p className="font-medium">Forgot your Google password?</p>
          <p className="mt-1 text-muted-foreground">Reset it with Google, then come back and sign in.</p>
          <Button variant="link" className="mt-1 h-auto px-0" asChild>
            <a href="https://accounts.google.com/signin/recovery" target="_blank" rel="noreferrer">
              Recover your Google account
            </a>
          </Button>
        </li>
        <li className="rounded-2xl border border-border/70 bg-card p-4">
          <p className="font-medium">Signed in with a different Google account?</p>
          <p className="mt-1 text-muted-foreground">
            Your Kejafy account belongs to the email you first signed up with. Choose that account on Google&apos;s
            screen.
          </p>
        </li>
        <li className="rounded-2xl border border-border/70 bg-card p-4">
          <p className="font-medium">Still stuck?</p>
          <p className="mt-1 text-muted-foreground">
            <Link href="/contact" className="font-medium text-forest-ink hover:underline">
              Contact support
            </Link>{" "}
            and we&apos;ll help.
          </p>
        </li>
      </ol>

      <GoogleButton label="signin_with" />
    </div>
  );
}
