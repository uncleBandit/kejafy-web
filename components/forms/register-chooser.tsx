"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Building2, CheckCircle2, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { GoogleButton } from "./google-button";

const OPTIONS = {
  seeker: {
    icon: Search,
    title: "I'm looking for a home",
    body: "Rent or buy. Save properties, message sellers and get matches.",
    returnTo: "/dashboard",
    next: ["Sign in with Google", "Set your home preferences", "Start exploring"],
  },
  seller: {
    icon: Building2,
    title: "I want to list property",
    body: "Agents, owners and developers. Verify once, then publish listings.",
    returnTo: "/dashboard/become-agent",
    next: ["Sign in with Google", "Submit your ID for verification", "Create your first listing once approved"],
  },
} as const;

type Choice = keyof typeof OPTIONS;

export function RegisterChooser() {
  const params = useSearchParams();
  const [choice, setChoice] = useState<Choice>(params.get("as") === "agent" ? "seller" : "seeker");
  const selected = OPTIONS[choice];

  return (
    <div className="space-y-6">
      <div className="grid gap-3">
        {(Object.keys(OPTIONS) as Choice[]).map((key) => {
          const o = OPTIONS[key];
          const active = key === choice;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setChoice(key)}
              aria-pressed={active}
              className={cn(
                "flex items-start gap-4 rounded-2xl border-2 bg-card p-4 text-left transition-all",
                active ? "border-forest shadow-card" : "border-border hover:border-forest/30",
              )}
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  active ? "bg-forest text-white" : "bg-muted text-forest-ink",
                )}
              >
                <o.icon className="size-5" />
              </span>
              <span>
                <span className="block font-medium">{o.title}</span>
                <span className="block text-sm text-muted-foreground">{o.body}</span>
              </span>
            </button>
          );
        })}
      </div>

      <ol className="space-y-2 rounded-2xl bg-muted/60 p-4 text-sm">
        {selected.next.map((step, i) => (
          <li key={step} className="flex items-center gap-2 text-muted-foreground">
            <CheckCircle2 className={cn("size-4", i === 0 ? "text-forest-ink" : "text-muted-foreground/50")} />
            {step}
          </li>
        ))}
      </ol>

      <GoogleButton returnTo={selected.returnTo} label="signup_with" />
    </div>
  );
}
