"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { Lightbox, PlayIcon, formatDuration } from "./Lightbox";
import type { Media } from "./types";

type Body = "beige" | "black" | "wood";

// One look per TV so the stack feels collected over years, not bought as a set.
const sets: { body: Body; width: string; antenna?: boolean }[] = [
  { body: "beige", width: "md:w-[29%]", antenna: true },
  { body: "black", width: "md:w-[38%]" },
  { body: "wood", width: "md:w-[27%]", antenna: true },
  { body: "black", width: "md:w-[33%]" },
  { body: "wood", width: "md:w-[31%]" },
  { body: "beige", width: "md:w-[30%]", antenna: true },
];

const bodies: Record<Body, string> = {
  beige: "bg-[linear-gradient(160deg,#ddd0b6,#b4a383)] text-[#3a3226]",
  black: "bg-[linear-gradient(160deg,#34302c,#141210)] text-foreground/60",
  wood: "bg-[repeating-linear-gradient(95deg,#6e4728_0_6px,#5c3a20_6px_9px,#74502e_9px_16px)] text-[#f0d9b5]/70",
};

const noise =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const pad = (n: number) => String(n).padStart(2, "0");

const hoverQuery = "(hover: hover) and (prefers-reduced-motion: no-preference)";
const subscribeHover = (fn: () => void) => {
  const mq = window.matchMedia(hoverQuery);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
/** Live previews only on mouse devices without reduced motion (saves data on phones). */
const useLivePreviews = () =>
  useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia(hoverQuery).matches,
    () => false,
  );

/**
 * A stack of old CRT televisions, each tuned to a documentary. They power on when scrolled into
 * view and play silently; hovering one zooms it while the others drop to static. Click to watch.
 */
export function TvWall({ items, label }: { items: Media[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const live = useLivePreviews();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div ref={ref} className="relative">
        {/* Glow the screens throw on the wall */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-10 bottom-10 -z-10 bg-[radial-gradient(ellipse_55%_60%_at_50%_50%,rgb(120_170_255/0.10),transparent_70%)]" />

        <ul className="grid grid-cols-2 items-end gap-x-3 gap-y-8 md:flex md:flex-wrap md:justify-center md:gap-x-[2%] md:gap-y-12">
          {items.map((item, i) => {
            const set = sets[i % sets.length];
            const isHovered = hovered === i;
            const dimmed = hovered !== null && !isHovered;
            return (
              <li
                key={item.video}
                className={cn(
                  "relative transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]",
                  set.width,
                  isHovered && "z-10 md:-translate-y-3 md:scale-[1.08]",
                )}
              >
                {set.antenna && (
                  <span aria-hidden className="absolute -top-10 left-1/2 h-10 w-24 -translate-x-1/2 md:-top-14 md:h-14">
                    <span className="absolute bottom-0 left-1/2 h-full w-px origin-bottom -rotate-[28deg] bg-foreground/40" />
                    <span className="absolute bottom-0 left-1/2 h-full w-px origin-bottom rotate-[22deg] bg-foreground/40" />
                    <span className="absolute -bottom-1 left-1/2 h-2.5 w-6 -translate-x-1/2 rounded-t-full bg-[#2a2622]" />
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setViewing(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                  onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered((h) => (h === i ? null : h))}
                  aria-label={`Watch ${item.title}`}
                  className={cn(
                    "group relative block w-full rounded-[16px] p-2 text-left shadow-[0_30px_50px_-20px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.25),inset_0_-3px_0_rgb(0_0_0/0.3)] md:rounded-[22px] md:p-3",
                    bodies[set.body],
                  )}
                >
                  <span className="flex gap-2 md:gap-3">
                    {/* Screen */}
                    <span className="relative block aspect-[4/3] flex-1 overflow-hidden rounded-[14%/18%] bg-black shadow-[inset_0_0_0_3px_rgb(0_0_0/0.7)] [clip-path:inset(0_round_14%_/_18%)]">
                      <span
                        className={cn("absolute inset-0 block", on ? "crt-on" : "scale-y-0 opacity-0")}
                        style={{ animationDelay: `${i * 140}ms` }}
                      >
                        <Image
                          src={item.src}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 30vw, 45vw"
                          placeholder="blur"
                          blurDataURL={item.blur}
                          className={cn("object-cover transition duration-500", dimmed && "grayscale brightness-50")}
                        />
                        {live && on && viewing === null && item.video && (
                          <video
                            src={item.video}
                            muted
                            loop
                            autoPlay
                            playsInline
                            aria-hidden
                            className={cn("video-preview absolute inset-0 size-full object-cover transition duration-500", dimmed && "grayscale brightness-50")}
                          />
                        )}
                        {/* Static: faint always, loud when another channel has the floor */}
                        <span
                          aria-hidden
                          className={cn(
                            "absolute -inset-[20%] animate-grain mix-blend-screen transition-opacity duration-300",
                            dimmed ? "opacity-70" : "opacity-[0.12]",
                          )}
                          style={{ backgroundImage: noise }}
                        />
                        {/* Scanlines, curvature vignette, glass sheen */}
                        <span aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(0_0_0/0.28)_0_1px,transparent_1px_3px)]" />
                        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.75)_100%)]" />
                        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(135deg,rgb(255_255_255/0.16),transparent_35%)]" />

                        {/* On-screen display */}
                        <span className="absolute left-[7%] top-[7%] font-mono text-[10px] font-bold tracking-[0.15em] text-[#8dff9a] [text-shadow:0_0_6px_rgb(141_255_154/0.8)] md:text-xs">
                          CH {pad(i + 1)}
                        </span>
                        {item.duration && (
                          <span className="absolute right-[7%] top-[7%] hidden font-mono text-xs text-[#8dff9a]/80 md:block">
                            {formatDuration(item.duration)}
                          </span>
                        )}
                        <span
                          className={cn(
                            "absolute inset-x-[7%] bottom-[7%] flex items-end justify-between gap-2 transition-all duration-300",
                            "max-md:hidden",
                            isHovered ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
                          )}
                        >
                          <span className="font-display text-xs font-extrabold uppercase leading-tight tracking-tight text-foreground md:text-lg">
                            {item.title}
                          </span>
                          <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.15em] text-background md:flex">
                            <PlayIcon className="size-2.5" /> Watch
                          </span>
                        </span>
                      </span>
                    </span>

                    {/* Control panel */}
                    <span aria-hidden className="flex w-[12%] max-w-12 flex-col items-center justify-between py-1">
                      <span className="relative size-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,#5a554e,#111)] shadow-[0_2px_3px_rgb(0_0_0/0.5)] transition-transform duration-500 group-hover:rotate-90 md:size-6">
                        <span className="absolute left-1/2 top-0.5 h-1.5 w-px -translate-x-1/2 bg-white/40 md:h-2" />
                      </span>
                      <span className="size-3 rounded-full bg-[radial-gradient(circle_at_35%_30%,#5a554e,#111)] shadow-[0_2px_3px_rgb(0_0_0/0.5)] md:size-4" />
                      <span className="flex w-full flex-col gap-[3px]">
                        {[0, 1, 2, 3].map((k) => (
                          <span key={k} className="h-[2px] w-full rounded-full bg-black/35" />
                        ))}
                      </span>
                      <span className={cn("size-1.5 rounded-full transition-colors", on ? "bg-[#ff4d4d] shadow-[0_0_6px_#ff4d4d]" : "bg-black/40")} />
                    </span>
                  </span>
                  <span className="mt-1.5 block px-1 font-mono text-[8px] font-bold uppercase tracking-[0.3em] opacity-70 md:text-[9px]">
                    L&amp;F · Vision
                  </span>
                </button>
                {/* Feet */}
                <span aria-hidden className="mx-auto flex w-[70%] justify-between">
                  <span className="h-2 w-[12%] rounded-b bg-black/70" />
                  <span className="h-2 w-[12%] rounded-b bg-black/70" />
                </span>
                {/* Mobile caption under the set */}
                <span aria-hidden className="mt-2 block font-display text-xs font-bold uppercase tracking-tight md:hidden">
                  {item.title}
                  {item.duration && <span className="ml-2 font-mono font-normal text-muted">{formatDuration(item.duration)}</span>}
                </span>
              </li>
            );
          })}
        </ul>
        {/* Shelf */}
        <div aria-hidden className="mt-1 hidden h-3 rounded-sm bg-[linear-gradient(180deg,#3a2a1c,#1c140d)] shadow-[0_20px_40px_rgb(0_0_0/0.6)] md:block" />
        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
          {live ? "Hover to change the channel · click to watch" : "Tap a TV to watch"}
        </p>
      </div>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
