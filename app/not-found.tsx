import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/navigation/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-forest-ink">
        <Compass className="size-6" />
      </span>
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">This page has moved out</h1>
        <p className="text-muted-foreground">We couldn&apos;t find what you were looking for.</p>
      </div>
      <div className="flex gap-2">
        <Button asChild>
          <Link href="/properties">Explore properties</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}
