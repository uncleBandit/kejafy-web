import { Suspense, type ReactNode } from "react";
import { SiteFooter } from "@/components/navigation/site-footer";
import { SiteHeader, SiteHeaderFallback } from "@/components/navigation/site-header";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<SiteHeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
