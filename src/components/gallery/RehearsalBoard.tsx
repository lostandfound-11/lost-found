"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox, PlayIcon, formatDuration } from "./Lightbox";
import type { Media } from "./types";

type RehearsalBoardProps = {
  /** Two videos: a portrait one (tall tile) then a landscape one (wide tile). */
  videos: Media[];
  /** Four stills for the remaining tiles. */
  stills: Media[];
  /** Short label per still, in order (e.g. "day one."). */
  stillTitles?: string[];
  label: string;
};

/** How long each tile holds the spotlight. */
const SPOT_MS = 2600;

// Bento placement in tile order (videos first, then stills). Desktop: tall trailer on the left,
// wide video top-middle, stills around them. Mobile: two columns, packed densely.
const tiles = [
  "row-span-2 md:col-span-3 md:row-span-4",
  "col-span-2 md:col-span-6 md:row-span-2",
  "md:col-span-3 md:row-span-2",
  "md:col-span-3 md:row-span-2",
  "md:col-span-3 md:row-span-2",
  "md:col-span-3 md:row-span-2",
];

// The spotlight hops around the board instead of reading left to right.
const spotOrder = [1, 3, 0, 5, 2, 4];

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Trailers and workshop stills on one bento board. Tiles pop in one after another, then a
 * spotlight moves around on its own: the lit tile grows a little, comes into full colour and
 * glows (videos play a silent preview) while the rest dim. Hover takes over the spotlight;
 * click opens everything in the viewer.
 */
export function RehearsalBoard({ videos, stills, stillTitles, label }: RehearsalBoardProps) {
  const items = [...videos, ...stills];
  const rootRef = useRef<HTMLUListElement>(null);
  const [visible, setVisible] = useState(false);
  const [inView, setInView] = useState(false);
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const pointer = useRef("mouse");
  const lit = hovered ?? (visible ? spotOrder[step % spotOrder.length] : null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || hovered !== null || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setStep((s) => s + 1), SPOT_MS);
    return () => window.clearTimeout(id);
  }, [step, inView, hovered, viewing]);

  return (
    <>
      <ul
        ref={rootRef}
        aria-label={label}
        className="grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-3 md:h-[min(78vh,680px)] md:auto-rows-auto md:grid-cols-12 md:grid-rows-4 md:gap-4"
      >
        {items.map((item, i) => {
          const isVideo = Boolean(item.video);
          const isLit = lit === i;
          const still = i - videos.length;
          return (
            <li
              key={i}
              className={cn("transition-[opacity,translate,filter] duration-1000 ease-[cubic-bezier(0.2,0.7,0.2,1)]", tiles[i])}
              style={{
                transitionDelay: visible ? `${i * 110}ms` : "0ms",
                opacity: visible ? 1 : 0,
                translate: visible ? "0 0" : "0 40px",
                filter: visible ? "none" : "blur(12px)",
              }}
            >
              <button
                type="button"
                // On touch, the first tap moves the spotlight here (the loop carries on from it); the next tap opens.
                onPointerDown={(e) => (pointer.current = e.pointerType)}
                onClick={() => {
                  if (pointer.current === "touch" && !isLit) setStep(spotOrder.indexOf(i));
                  else setViewing(i);
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                aria-label={`Open ${item.alt}`}
                className={cn(
                  "group relative block size-full overflow-hidden rounded-2xl bg-surface text-left ring-1 transition-[box-shadow,--tw-ring-color] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]",
                  isLit
                    ? "z-10 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9),0_0_50px_rgb(255_255_255/0.12)] ring-foreground/50"
                    : "ring-foreground/10",
                )}
              >
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes={i === 1 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  placeholder="blur"
                  blurDataURL={item.blur}
                  className={cn(
                    "object-cover transition-[scale,filter] ease-out",
                    isLit
                      ? "scale-[1.08] brightness-100 grayscale-0 [transition-duration:6s,700ms]"
                      : "scale-100 brightness-[0.65] grayscale-[0.4] [transition-duration:1.2s,700ms]",
                  )}
                />
                {isVideo && isLit && viewing === null && (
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
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/5 to-transparent" />

                {/* Top row: badge + duration / still number */}
                <span className="absolute inset-x-3 top-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/80 md:inset-x-4 md:top-4">
                  <span className="flex items-center gap-2 rounded-full bg-background/40 px-2.5 py-1 backdrop-blur-md">
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        isVideo ? "bg-crimson" : "bg-foreground/70",
                        isVideo && isLit && "animate-blink",
                      )}
                    />
                    {isVideo ? (item.badge ?? "Video") : `Still ${pad(still + 1)}`}
                  </span>
                  {item.duration && <span className="tabular-nums">{formatDuration(item.duration)}</span>}
                </span>

                {/* Bottom: title */}
                <span className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 md:inset-x-5 md:bottom-5">
                  <span className="min-w-0">
                    <span className="block font-display text-base font-bold uppercase leading-none tracking-tight md:text-2xl">
                      {isVideo ? item.title : (stillTitles?.[still] ?? item.title)}
                    </span>
                    <span className="block overflow-hidden">
                      <span
                        className={cn(
                          "mt-1 block truncate text-xs text-foreground/65 transition-[translate,opacity] duration-500 ease-out md:text-sm",
                          isLit || isVideo ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
                        )}
                      >
                        {isVideo ? item.caption : item.title}
                      </span>
                    </span>
                  </span>
                  {isVideo && (
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full transition-colors duration-500 md:size-12",
                        isLit ? "bg-accent text-background" : "border border-foreground/40 bg-background/30 backdrop-blur-md",
                      )}
                    >
                      <PlayIcon className="size-4 translate-x-px" />
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
