"use client";

import { useEffect, useRef } from "react";

type RevealProps = {
  delay?: number;
  /**
   * Fade the wrapper too (default). Set false when the children hold a backdrop-filter:
   * an ancestor with opacity < 1 stops the blur, so they fade themselves via `.reveal-fade`.
   */
  fade?: boolean;
  className?: string;
  children: React.ReactNode;
};

/** Fades + lifts its children into view the first time they scroll on screen. */
export function Reveal({ delay = 0, fade = true, className, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.visible = "";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={fade ? true : "lift"}
      className={className}
      style={{ "--delay": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
