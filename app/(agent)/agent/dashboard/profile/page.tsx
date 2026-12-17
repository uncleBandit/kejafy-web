import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { ProfileForm } from "@/components/forms/profile-form";
import { StandingCard } from "@/components/dashboard/standing-card";
import { SellerPublicLink } from "@/components/dashboard/seller-public-link";

export const metadata: Metadata = { title: "Profile & standing" };

export default function AgentProfilePage() {
  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Account"
        title="Profile & standing"
        description="How customers see you, and your record with Kejafy."
        actions={<SellerPublicLink />}
      />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
          <h2 className="mb-6 text-lg font-semibold">Seller profile</h2>
          <ProfileForm />
        </section>
        <div className="space-y-4">
          <StandingCard detailed />
          <div className="rounded-2xl border border-border/70 bg-card p-5 text-sm text-muted-foreground shadow-card">
            <p className="font-medium text-foreground">How standing works</p>
            <p className="mt-1.5">
              Strikes come from upheld reports and revoked verifications, and expire over time. A warning has no
              effect. Restricted accounts can&apos;t submit or feature listings. Suspended accounts have their listings
              hidden.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
