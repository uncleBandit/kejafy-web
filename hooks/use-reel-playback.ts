"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Plays a muted <video> only while it's mostly on screen (and, if `hover` is
 * given, only while hovered on devices that can hover). Keeps dozens of reels
 * on a page from all downloading and playing at once.
 */
export function useReelPlayback({ threshold = 0.6, hoverOnly = false }: { threshold?: number; hoverOnly?: boolean } = {}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= threshold), {
      threshold: [0, threshold, 1],
    });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    // On touch screens there is no hover, so "in view" is enough.
    const canHover = typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;
    const shouldPlay = inView && (!hoverOnly || !canHover || hovered);
    if (shouldPlay) {
      el.play().catch(() => {
        // Autoplay can be refused (data saver, battery saver). The poster stays.
      });
    } else {
      el.pause();
    }
  }, [inView, hovered, hoverOnly]);

  const bind = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
  };
  const videoProps = {
    onPlaying: () => setPlaying(true),
    onPause: () => setPlaying(false),
  };

  return { videoRef, bind, videoProps, inView, playing };
}
