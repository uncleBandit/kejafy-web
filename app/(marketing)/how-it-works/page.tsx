import Link from "next/link";
import type { Metadata } from "next";
import {
  BadgeCheck,
  Ban,
  CircleCheck,
  Clock,
  FileSearch,
  MessageSquare,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How it works",
  description: "How Kejafy verifies sellers and listings, and how to find, enquire about and list property.",
};

const SEEKER_STEPS = [
  { icon: Search, title: "Search and filter", body: "Filter by neighbourhood, budget, bedrooms, and even water, power and security ratings." },
  { icon: PlayCircle, title: "Watch the video tour", body: "Every listing is video-first. Walk through the home and the street before you leave yours." },
  { icon: MessageSquare, title: "Enquire on Kejafy", body: "Chat with the seller in-app, ask public questions, and book a viewing." },
  { icon: CircleCheck, title: "View, then pay", body: "Meet in person and check documents. Never pay anything before you have viewed." },
];

const SELLER_STEPS = [
  { icon: UserCheck, title: "Get verified", body: "Apply as an agent, owner or developer with your national ID and a selfie. We review every application." },
  { icon: Upload, title: "Create your listing", body: "Add details, pin the location, upload video tours, and rate the neighbourhood honestly." },
  { icon: FileSearch, title: "Submit for review", body: "Our team reviews each listing before it goes live. You'll see the reason if changes are needed." },
  { icon: Sparkles, title: "Go live and get featured", body: "Manage enquiries from your dashboard. Feature a listing to appear first in search." },
];

const STATUSES = [
  { icon: Clock, label: "Pending verification", tone: "bg-warning-soft text-warning", body: "Submitted and waiting for the Kejafy team to review it. Not visible to the public yet." },
  { icon: BadgeCheck, label: "Verified", tone: "bg-success-soft text-success", body: "Live, and Kejafy has checked the ownership documents or inspected the property on site." },
  { icon: XCircle, label: "Rejected", tone: "bg-destructive/10 text-destructive", body: "Didn't pass review. The seller sees why, can fix it, and can submit again." },
  { icon: Ban, label: "Suspended", tone: "bg-muted text-muted-foreground", body: "Taken down after upheld reports or a policy breach. Repeat offences restrict the seller's account." },
];

function Steps({ steps }: { steps: typeof SEEKER_STEPS }) {
  return (
    <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} className="relative rounded-3xl border border-border/70 bg-card p-6 shadow-card">
          <span className="absolute top-6 right-6 text-4xl font-semibold text-muted">{i + 1}</span>
          <s.icon className="mb-5 size-6 text-forest-ink" />
          <h3 className="font-semibold">{s.title}</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export default function HowItWorksPage() {
  return (
    <>
      <section className="container-page py-20">
        <div className="max-w-3xl space-y-5">
          <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">How it works</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            A marketplace with checks at every step.
          </h1>
          <p className="text-lg text-muted-foreground">
            Whether you&apos;re searching or selling, here&apos;s what happens on Kejafy and what we check along the way.
          </p>
        </div>
      </section>

      <section className="container-page space-y-8 pb-20">
        <h2 className="text-2xl font-semibold tracking-tight">Finding a home</h2>
        <Steps steps={SEEKER_STEPS} />
      </section>

      <section id="verification" className="scroll-mt-24 bg-forest-deep py-20 text-white">
        <div className="container-page grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <ShieldCheck className="size-8 text-gold" />
            <h2 className="text-3xl font-semibold tracking-tight">Verification, explained</h2>
            <p className="text-white/75">
              Every seller passes an identity check before they can list. Every listing is reviewed before it&apos;s
              published. A listing earns the <span className="font-semibold text-gold">Verified</span> badge when our
              team has also checked its documents or visited the property.
            </p>
            <p className="text-white/75">
              Sellers build a standing over time. Upheld reports lead to strikes, and strikes restrict or suspend an
              account.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {STATUSES.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white p-5 text-foreground">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${s.tone}`}>
                  <s.icon className="size-3.5" /> {s.label}
                </span>
                <p className="mt-3 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sellers" className="container-page scroll-mt-24 space-y-8 py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight">Listing a property</h2>
            <p className="max-w-2xl text-muted-foreground">
              For agents, property owners and developers. Your first listings are free; paid plans raise your listing
              limit, and featured packages put a listing at the top of search.
            </p>
          </div>
          <Button asChild>
            <Link href="/register?as=agent">Start listing</Link>
          </Button>
        </div>
        <Steps steps={SELLER_STEPS} />
      </section>
    </>
  );
}
