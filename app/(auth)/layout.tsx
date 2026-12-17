import type { ReactNode } from "react";
import { BadgeCheck, PlayCircle, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/navigation/logo";

const POINTS = [
  { icon: ShieldCheck, text: "Every seller passes an ID check" },
  { icon: BadgeCheck, text: "Listings reviewed before going live" },
  { icon: PlayCircle, text: "Video tours of real homes" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-forest-deep p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(40rem 25rem at 100% 0%, rgba(201,162,74,0.3), transparent 60%), radial-gradient(35rem 25rem at 0% 100%, rgba(31,92,72,0.9), transparent 60%)",
          }}
        />
        <Logo inverted className="relative" />
        <div className="relative space-y-8">
          <h2 className="max-w-md text-4xl leading-tight font-semibold tracking-tight">
            Homes you can trust, from sellers we&apos;ve checked.
          </h2>
          <ul className="space-y-4">
            {POINTS.map((p) => (
              <li key={p.text} className="flex items-center gap-3 text-white/85">
                <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-gold">
                  <p.icon className="size-4.5" />
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/50">Never pay before you have viewed a property in person.</p>
      </div>
      <div className="flex flex-col">
        <div className="p-6 lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
