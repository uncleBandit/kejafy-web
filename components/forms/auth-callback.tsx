"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authKeys, homeFor } from "@/hooks/use-auth";
import { authService } from "@/services/auth";
import { errorMessage } from "@/services/api";
import { useSessionStore } from "@/stores/session-store";

/**
 * The API redirects here after Google sign-in (`/auth/callback?new=true|false`).
 * The session cookie is already set; confirm it, then send the user on.
 */
export function AuthCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const returnTo = useSessionStore((s) => s.returnTo);
  const setReturnTo = useSessionStore((s) => s.setReturnTo);
  const [error, setError] = useState<string | null>(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const isNew = params.get("new") === "true";

    authService
      .me()
      .then((user) => {
        queryClient.setQueryData(authKeys.me, user);
        const safeReturn = returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") && !returnTo.startsWith("/auth") ? returnTo : null;
        setReturnTo(null);
        const target = safeReturn ?? (isNew ? "/dashboard/profile#preferences" : homeFor(user.role));
        router.replace(target);
      })
      .catch((e) =>
        setError(
          `${errorMessage(e)} If this keeps happening, your browser may be blocking Kejafy's sign-in cookie.`,
        ),
      );
  }, [params, queryClient, returnTo, router, setReturnTo]);

  if (error) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-semibold">We couldn&apos;t finish signing you in</h1>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button asChild>
          <Link href="/login">Try again</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <Loader2 className="size-8 animate-spin text-forest-ink" />
      <p className="text-muted-foreground">Signing you in…</p>
    </div>
  );
}

const ERROR_MESSAGES: Record<string, string> = {
  access_denied: "You cancelled the Google sign-in.",
  account_linking_failed: "This Google account couldn't be linked to an existing Kejafy account.",
  login_failed: "Google sign-in didn't complete.",
};

export function AuthErrorMessage() {
  const params = useSearchParams();
  const code = params.get("error") ?? "login_failed";
  return <p className="text-muted-foreground">{ERROR_MESSAGES[code] ?? ERROR_MESSAGES.login_failed}</p>;
}
