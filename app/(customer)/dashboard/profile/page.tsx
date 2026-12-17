import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { PreferencesForm } from "@/components/forms/preferences-form";
import { ProfileForm } from "@/components/forms/profile-form";

export const metadata: Metadata = { title: "Profile & preferences" };

export default function CustomerProfilePage() {
  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader eyebrow="Account" title="Profile & preferences" />
      <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
        <h2 className="mb-6 text-lg font-semibold">Personal details</h2>
        <ProfileForm />
      </section>
      <section id="preferences" className="scroll-mt-24 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
        <h2 className="text-lg font-semibold">Home preferences</h2>
        <p className="mb-6 text-sm text-muted-foreground">We use these to match you with properties.</p>
        <PreferencesForm />
      </section>
    </div>
  );
}
