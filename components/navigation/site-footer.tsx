import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/config";
import { Logo } from "./logo";

const COLUMNS = [
  {
    title: "Discover",
    links: [
      { href: "/reels", label: "Watch reels" },
      { href: "/properties", label: "Explore properties" },
      { href: "/properties/map", label: "Map view" },
      { href: "/properties?purpose=FOR_RENT", label: "Homes for rent" },
      { href: "/properties?purpose=FOR_SALE", label: "Homes for sale" },
    ],
  },
  {
    title: "Kejafy",
    links: [
      { href: "/about", label: "About us" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/contact", label: "Contact support" },
    ],
  },
  {
    title: "For sellers",
    links: [
      { href: "/register?as=agent", label: "List your property" },
      { href: "/how-it-works#verification", label: "Verification" },
      { href: "/agent/dashboard", label: "Agent dashboard" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest-deep text-white/80">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo inverted />
          <p className="max-w-xs text-sm leading-relaxed">
            A trusted marketplace for homes and property in Kenya. Every seller is identity-checked, and verified
            listings carry the badge to prove it.
          </p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm text-gold hover:underline">
            {SUPPORT_EMAIL}
          </a>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-4 text-sm font-semibold text-white">{col.title}</h3>
            <ul className="space-y-2.5 text-sm">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-gold">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-white/60 sm:flex-row sm:justify-between">
          <p>© Kejafy. All rights reserved.</p>
          <p>Never pay before you have viewed a property in person.</p>
        </div>
      </div>
    </footer>
  );
}
