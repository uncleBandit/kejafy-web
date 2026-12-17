import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Eye, HeartHandshake, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Kejafy",
  description: "Kejafy is a property marketplace built around trust: verified sellers, reviewed listings and video tours.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust first",
    body: "We verify the people before the property. No listing goes live until its seller has passed identity checks and our team has reviewed it.",
  },
  {
    icon: Eye,
    title: "Show, don't tell",
    body: "Video tours and an honest neighbourhood report, covering water, power, security, roads, noise and flood risk, so you know before you go.",
  },
  {
    icon: HeartHandshake,
    title: "Fair to both sides",
    body: "Buyers and tenants browse and enquire for free. Sellers pay only to list more or to be featured, never to reach a lead.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-page py-20">
        <div className="max-w-3xl space-y-6">
          <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">About Kejafy</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Finding a home in Kenya shouldn&apos;t start with a leap of faith.
          </h1>
          <p className="text-lg text-muted-foreground">
            &ldquo;Keja&rdquo; is Sheng for home. Kejafy exists because house-hunting too often means paying viewing fees
            for houses that don&apos;t exist, chasing agents who vanish, and discovering the water only runs twice a week
            after you&apos;ve moved in.
          </p>
          <p className="text-lg text-muted-foreground">
            We&apos;re building a marketplace where you can trust what you see: verified sellers, reviewed listings and
            real video, so your first visit is a confirmation, not a gamble.
          </p>
        </div>
      </section>

      <section className="bg-card py-20">
        <div className="container-page grid gap-6 md:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-3xl border border-border/70 bg-background p-8">
              <span className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-forest text-white">
                <v.icon className="size-5" />
              </span>
              <h2 className="text-lg font-semibold">{v.title}</h2>
              <p className="mt-2 text-muted-foreground">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page flex flex-col items-start gap-6 py-20 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="max-w-xl text-2xl font-semibold tracking-tight text-balance">
          Ready to look around, or to list a property you can stand behind?
        </h2>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/properties">
              Explore properties <ArrowRight />
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/register?as=agent">List with Kejafy</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
