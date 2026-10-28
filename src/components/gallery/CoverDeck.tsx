"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");
const AUTOPLAY_MS = 3800;

type CoverDeckProps = {
  items: Media[];
  label: string;
  /** Big cover headline per item (same order as items). */
  titles?: string[];
  /** Small masthead text, e.g. "LJ Workshop". */
  masthead?: string;
  /** Word in the footer counter, e.g. "Still 01 / 04". */
  unit?: string;
  /** Serif line in the footer; defaults to the item title. */
  byline?: string;
  /** "top" = big cover headline; "bottom" = smaller name above the footer, keeping faces clear. */
  headline?: "top" | "bottom";
};

/**
 * Stills as magazine covers: one large cover in front with a bold headline, the neighbours peeking
 * out behind it, smaller and dimmed. Rotates on its own (pauses on hover/focus), click a side cover
 * to bring it forward, click the front cover to open it full size. Swipe works on touch.
 */
export function CoverDeck({ items, label, titles, masthead = "Lost & Found", unit = "Still", byline, headline = "top" }: CoverDeckProps) {
  const [active, setActive] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const swipe = useRef<number | null>(null);
  const n = items.length;

  const go = (i: number) => setActive(((i % n) + n) % n);

  useEffect(() => {
    if (paused || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % n), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, viewing, n]);

  return (
    <>
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${label} — ${active + 1} of ${n}`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(active + 1);
          if (e.key === "ArrowLeft") go(active - 1);
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipe.current === null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        }}
        className="relative h-[min(118vw,560px)] overflow-hidden outline-none md:h-[min(52vw,640px)]"
      >
        {/* Stage light behind the front cover */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_40%_55%_at_50%_50%,rgb(255_255_255/0.14),transparent_70%)]" />

        {items.map((item, i) => {
          // Circular offset from the front cover: -1 left, 0 front, +1 right, others hidden behind.
          let o = i - active;
          if (o > n / 2) o -= n;
          if (o < -n / 2) o += n;
          const front = o === 0;
          const side = Math.abs(o) === 1;
          const title = titles?.[i] ?? item.title ?? label;
          return (
            <button
              key={i}
              type="button"
              tabIndex={front || side ? 0 : -1}
              aria-label={front ? `Open ${item.alt}` : `Show ${title}`}
              onClick={() => (front ? setViewing(i) : go(i))}
              className={cn(
                "group absolute left-1/2 top-1/2 aspect-[4/5] h-[86%] max-w-[78vw] overflow-hidden [container-type:inline-size] rounded-[22px] text-left shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95)] transition-[transform,opacity,filter] duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)] md:rounded-[28px]",
                !front && !side && "pointer-events-none",
              )}
              style={{
                zIndex: front ? 30 : side ? 20 : 10,
                opacity: front || side ? 1 : 0,
                filter: front ? "none" : "brightness(0.55) saturate(0.8)",
                transform: `translate(-50%, -50%) translateX(${o * 62}%) scale(${front ? 1 : side ? 0.8 : 0.6})`,
              }}
            >
              <Image
                src={item.src}
                alt=""
                fill
                sizes="(min-width: 768px) 520px, 80vw"
                placeholder="blur"
                blurDataURL={item.blur}
                className={cn("object-cover transition-transform duration-[1.4s]", front && "group-hover:scale-105")}
              />
              {/* Cover grade: darker at the top for the headline, at the bottom for the footer */}
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_9_8/0.75)_0%,transparent_38%,transparent_62%,rgb(10_9_8/0.85)_100%)]" />

              {/* Masthead + headline */}
              <span className="absolute inset-x-4 top-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.25em] text-foreground/80 md:inset-x-6 md:top-5 md:text-[10px]">
                <span>{masthead}</span>
                <span>Issue {pad(i + 1)}</span>
              </span>
              {headline === "top" && (
                <span
                  key={front ? `t-${i}-${active}` : `t-${i}`}
                  className={cn(
                    "absolute inset-x-4 top-9 block font-display text-[15cqw] font-extrabold uppercase leading-[0.86] tracking-tighter [hyphens:none] text-foreground [text-shadow:0_4px_30px_rgb(0_0_0/0.5)] md:inset-x-6 md:top-11",
                    front && "cover-title",
                  )}
                >
                  {title}
                </span>
              )}

              {/* Footer */}
              <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 md:inset-x-6 md:bottom-6">
                <span className="min-w-0">
                  {headline === "bottom" && (
                    <span
                      key={front ? `t-${i}-${active}` : `t-${i}`}
                      className={cn(
                        "mb-1.5 block font-display text-[8cqw] font-bold uppercase leading-[0.95] tracking-tight text-foreground [text-shadow:0_2px_20px_rgb(0_0_0/0.5)]",
                        front && "cover-title",
                      )}
                    >
                      {title}
                    </span>
                  )}
                  <span className="block font-serif text-lg italic leading-tight text-accent md:text-2xl">{byline ?? item.title ?? label}</span>
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/70 md:text-[10px]">
                    {unit} {pad(i + 1)} / {pad(n)}
                  </span>
                </span>
                {front && (
                  <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-background md:px-4 md:py-2 md:text-[10px]">
                    {item.video ? (
                      <>
                        Play
                        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-3">
                          <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
                        </svg>
                      </>
                    ) : (
                      <>
                        View
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className="size-3">
                          <path d="M4 10V4h6M20 14v6h-6M4 4l7 7M20 20l-7-7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </>
                    )}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dots / progress */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {items.map((item, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show ${unit.toLowerCase()} ${i + 1}`}
            aria-current={i === active}
            onClick={() => go(i)}
            className="relative h-1 w-8 overflow-hidden rounded-full bg-foreground/15 md:w-12"
          >
            <span
              key={i === active ? `p-${active}-${paused}` : undefined}
              className={cn("absolute inset-0 origin-left rounded-full bg-accent", i === active ? (paused ? "scale-x-100" : "cover-progress") : "scale-x-0")}
              style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
            />
          </button>
        ))}
      </div>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
