"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const FPS = 24;
const pad = (n: number) => String(n).padStart(2, "0");

/** Running SMPTE-style timecode (HH:MM:SS:FF) since page load. */
export function Timecode({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const frames = Math.floor((t % 1) * FPS);
      const secs = Math.floor(t);
      if (ref.current) {
        ref.current.textContent = `${pad(Math.floor(secs / 3600))}:${pad(Math.floor(secs / 60) % 60)}:${pad(secs % 60)}:${pad(frames)}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      00:00:00:00
    </span>
  );
}
