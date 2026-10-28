"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox, PlayIcon, formatDuration } from "./Lightbox";
import type { Media } from "./types";

type LiftDeckProps = {
  items: Media[];
  label: string;
};

/** How long each card stays lifted before the next one takes its turn. */
const LIFT_MS = 3200;

/**
 * Tall video cards in a row. One at a time lifts out of its slot — bigger, tilted, its silent
 * preview playing — leaving a dashed outline behind and a glass "Play" pill floating beside it,
 * then settles back as the next one lifts. Hover lifts a card yourself; click opens the viewer.
 */
export function LiftDeck({ items, label }: LiftDeckProps) {
  const rootRef = useRef<HTMLUListElement>(null);
  const [auto, setAuto] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const pointer = useRef("mouse");
  const n = items.length;
  const lifted = hovered ?? (inView ? auto : null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || hovered !== null || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setAuto((a) => (a + 1) % n), LIFT_MS);
    return () => window.clearTimeout(id);
  }, [auto, inView, hovered, viewing, n]);

  return (
    <>
      <ul
        ref={rootRef}
        aria-label={label}
        className="mx-auto grid max-w-[1000px] grid-cols-3 gap-3 py-8 sm:gap-6 md:gap-10 md:py-12"
      >
        {items.map((item, i) => {
          const isLifted = lifted === i;
          // Cards left of centre tilt one way, right of centre the other; the middle one leans right.
          const tilt = i < (n - 1) / 2 ? -1 : 1;
          return (
            <li key={i} className="relative">
              {/* The slot the card leaves behind */}
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 rounded-[20px] border border-dashed border-foreground/30 transition-opacity duration-500 md:rounded-[28px]",
                  isLifted ? "opacity-100" : "opacity-0",
                )}
              />
              <button
                type="button"
                onPointerDown={(e) => (pointer.current = e.pointerType)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                onClick={() => {
                  // On touch, the first tap lifts the card; the next one opens it.
                  if (pointer.current === "touch" && !isLifted) setAuto(i);
                  else setViewing(i);
                }}
                aria-label={`Play ${item.title}`}
                className={cn(
                  "group relative block aspect-[9/16] w-full overflow-hidden rounded-[20px] bg-surface text-left ring-1 transition-[translate,rotate,scale,box-shadow] duration-700 ease-[cubic-bezier(0.34,1.4,0.5,1)] md:rounded-[28px]",
                  isLifted
                    ? "z-10 scale-[1.07] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95),0_0_60px_rgb(255_255_255/0.08)] ring-foreground/30"
                    : "scale-100 shadow-[0_20px_40px_-24px_rgb(0_0_0/0.9)] ring-foreground/10",
                )}
                style={{
                  translate: isLifted ? `${tilt * 6}% -7%` : "0 0",
                  rotate: isLifted ? `${tilt * 5}deg` : "0deg",
                }}
              >
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 320px, 33vw"
                  placeholder="blur"
                  blurDataURL={item.blur}
                  className={cn(
                    "object-cover transition duration-700",
                    isLifted ? "brightness-100" : "brightness-[0.65] grayscale-[0.3]",
                  )}
                />
                {isLifted && viewing === null && item.video && (
                  <video
                    src={item.video}
                    muted
                    loop
                    autoPlay
                    playsInline
                    aria-hidden
                    className="video-preview absolute inset-0 size-full object-cover"
                  />
                )}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-background/30" />

                {/* Top: tag pill + duration */}
                <span className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2 md:inset-x-4 md:top-4">
                  <span className="flex items-center gap-1.5 rounded-full border border-foreground/15 bg-background/35 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.15em] backdrop-blur-md md:text-[10px]">
                    <span className={cn("size-1.5 rounded-full bg-crimson", isLifted && "animate-blink")} />
                    {item.badge ?? "Video"}
                  </span>
                  {item.duration && (
                    <span className="hidden font-mono text-[10px] tabular-nums text-foreground/75 sm:block">
                      {formatDuration(item.duration)}
                    </span>
                  )}
                </span>

                {/* Bottom: title + chips */}
                <span className="absolute inset-x-2.5 bottom-3 md:inset-x-5 md:bottom-5">
                  <span className="block font-display text-sm font-bold uppercase leading-none tracking-tight sm:text-lg md:text-2xl">
                    {item.title}
                  </span>
                  <span className="mt-2 hidden flex-wrap gap-1.5 sm:flex md:mt-3">
                    <span className="rounded-full border border-foreground/15 bg-background/35 px-2.5 py-1 text-[10px] text-foreground/80 backdrop-blur-md">
                      {item.caption ?? "Film"}
                    </span>
                    <span className="rounded-full border border-foreground/15 bg-background/35 px-2.5 py-1 text-[10px] text-foreground/80 backdrop-blur-md">
                      Lost &amp; Found
                    </span>
                  </span>
                </span>
              </button>

              {/* Glass pill that pops beside the lifted card */}
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute top-[22%] z-20 hidden items-center gap-2 rounded-full border border-foreground/25 bg-foreground/15 px-4 py-2.5 text-sm font-semibold shadow-[0_10px_30px_rgb(0_0_0/0.4)] backdrop-blur-xl transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.34,1.6,0.5,1)] md:flex",
                  tilt < 0 ? "-right-8" : "-left-8",
                  isLifted ? "scale-100 opacity-100 delay-300" : "scale-50 opacity-0",
                )}
              >
                <PlayIcon className="size-3.5" />
                Play
              </span>
            </li>
          );
        })}
      </ul>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
