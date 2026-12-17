/* eslint-disable @next/next/no-img-element -- media hosts come from the API's storage bucket */
import { Home, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Listing cover. Kejafy listings are video-first, so the cover is the first
 * video's thumbnail; when there is none we draw a branded placeholder.
 */
export function PropertyMedia({
  src,
  alt,
  className,
  showPlay = false,
  seed = 0,
}: {
  src: string | null;
  alt: string;
  className?: string;
  showPlay?: boolean;
  seed?: number;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
      ) : (
        <Placeholder seed={seed} />
      )}
      {showPlay && (
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          <PlayCircle className="size-3.5" /> Video tour
        </span>
      )}
    </div>
  );
}

const GRADIENTS = [
  "from-forest to-forest-light",
  "from-forest-deep to-[#2f6b55]",
  "from-forest-light to-forest-ink",
  "from-forest-light to-forest-deep",
];

function Placeholder({ seed }: { seed: number }) {
  return (
    <div className={cn("absolute inset-0 bg-gradient-to-br", GRADIENTS[Math.abs(seed) % GRADIENTS.length])}>
      <svg className="absolute inset-0 size-full opacity-[0.12]" aria-hidden>
        <defs>
          <pattern id={`p-${seed}`} width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M0 28 28 0" stroke="#ffffff" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#p-${seed})`} />
      </svg>
      <Home className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-white/50" />
    </div>
  );
}
