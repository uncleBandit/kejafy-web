"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authKeys, homeFor } from "@/hooks/use-auth";
import { GOOGLE_CLIENT_ID } from "@/lib/config";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { useSessionStore } from "@/stores/session-store";

// Google Identity Services: just the bits we use.
interface GoogleId {
  initialize: (opts: {
    client_id: string;
    callback: (res: { credential?: string }) => void;
    ux_mode?: "popup";
    auto_select?: boolean;
  }) => void;
  renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const GSI_SRC = "https://accounts.google.com/gsi/client";
let gsiPromise: Promise<void> | null = null;

function loadGsi() {
  gsiPromise ??= new Promise<void>((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const script = document.createElement("script");
    script.src = GSI_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiPromise = null;
      reject(new Error("Couldn't load Google sign-in."));
    };
    document.head.appendChild(script);
  });
  return gsiPromise;
}

/**
 * "Sign in with Google", the same way the Android app does it: Google gives
 * the browser an ID token for the backend's web client ID, and we post it to
 * /api/v1/auth/google, which starts the session.
 */
export function GoogleButton({
  returnTo,
  label = "continue_with",
  className,
}: {
  /** Where to go after sign-in; otherwise the remembered page or the user's dashboard. */
  returnTo?: string;
  label?: "signin_with" | "signup_with" | "continue_with";
  className?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const container = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "signing-in" | "error">("loading");

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;

    const onCredential = async ({ credential }: { credential?: string }) => {
      if (!credential) return;
      setState("signing-in");
      try {
        const user = await authService.signInWithGoogle(credential);
        queryClient.setQueryData(authKeys.me, user);
        queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "auth" || q.queryKey[1] !== "me" });
        const { returnTo: remembered, setReturnTo } = useSessionStore.getState();
        setReturnTo(null);
        const candidate = returnTo ?? remembered;
        const safe = candidate && candidate.startsWith("/") && !candidate.startsWith("//") ? candidate : null;
        toast.success(`Welcome, ${user.firstName}`);
        router.replace(safe ?? homeFor(user.role));
      } catch (e) {
        setState("ready");
        toast.error(errorMessage(e));
      }
    };

    loadGsi()
      .then(() => {
        if (cancelled || !container.current || !window.google) return;
        window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onCredential, ux_mode: "popup" });
        window.google.accounts.id.renderButton(container.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: label,
          logo_alignment: "center",
          width: Math.min(400, container.current.offsetWidth || 400),
        });
        setState("ready");
      })
      .catch(() => !cancelled && setState("error"));

    return () => {
      cancelled = true;
    };
  }, [label, queryClient, returnTo, router]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="flex gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-4 text-sm text-forest-ink">
        <AlertTriangle className="size-5 shrink-0 text-gold-deep" />
        <p>
          Google sign-in isn&apos;t configured. Set <code className="font-mono text-xs">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code>{" "}
          to the backend&apos;s web client ID (the Android app&apos;s <code className="font-mono text-xs">googleServerClientId</code>).
        </p>
      </div>
    );
  }

  return (
    <div className={cn("relative flex min-h-12 w-full items-center justify-center", className)}>
      <div ref={container} className={cn("flex w-full justify-center", state === "signing-in" && "invisible")} />
      {(state === "loading" || state === "signing-in") && (
        <span className="absolute inset-0 flex items-center justify-center gap-2 rounded-full border border-border bg-white text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          {state === "signing-in" ? "Signing you in…" : "Loading Google sign-in…"}
        </span>
      )}
      {state === "error" && (
        <p className="text-sm text-destructive">Couldn&apos;t load Google sign-in. Check your connection and reload.</p>
      )}
    </div>
  );
}
