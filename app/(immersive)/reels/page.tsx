import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { ReelFeed } from "@/components/reels/reel-feed";

export const metadata: Metadata = {
  title: "Reels",
  description: "Scroll video tours of verified homes across Kenya.",
};

export default function ReelsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center bg-forest-night">
          <Loader2 className="size-8 animate-spin text-gold" />
        </div>
      }
    >
      <ReelFeed />
    </Suspense>
  );
}
