import type { Metadata } from "next";
import { Flag, Mail, MessageSquare, ShieldAlert } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get help from the Kejafy support team.",
};

const CHANNELS = [
  {
    icon: Mail,
    title: "Email support",
    body: "We reply within one working day.",
    action: { label: SUPPORT_EMAIL, href: `mailto:${SUPPORT_EMAIL}` },
  },
  {
    icon: Flag,
    title: "Report a listing",
    body: "Open the listing and use “Report this listing”. It goes straight to our trust team.",
  },
  {
    icon: MessageSquare,
    title: "Questions about a property",
    body: "Message the seller from the listing page, or ask a public question under the video.",
  },
];

export default function ContactPage() {
  return (
    <section className="container-page grid gap-12 py-20 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-8">
        <div className="space-y-4">
          <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">Contact</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance">How can we help?</h1>
          <p className="text-lg text-muted-foreground">
            Questions about your account, a listing, or selling on Kejafy, we&apos;re here.
          </p>
        </div>
        <div className="space-y-3">
          {CHANNELS.map((c) => (
            <div key={c.title} className="flex gap-4 rounded-2xl border border-border/70 bg-card p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-forest-ink">
                <c.icon className="size-5" />
              </span>
              <div>
                <p className="font-medium">{c.title}</p>
                <p className="text-sm text-muted-foreground">{c.body}</p>
                {c.action && (
                  <a href={c.action.href} className="mt-1 inline-block text-sm font-medium text-forest-ink hover:underline">
                    {c.action.label}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-5 text-sm text-forest-ink">
          <ShieldAlert className="size-5 shrink-0 text-gold-deep" />
          <p>
            <span className="font-semibold">Asked to pay before a viewing?</span> Don&apos;t. Report the listing and
            we&apos;ll investigate.
          </p>
        </div>
      </div>
      <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-card">
        <h2 className="mb-6 text-xl font-semibold">Send us a message</h2>
        <ContactForm />
      </div>
    </section>
  );
}
