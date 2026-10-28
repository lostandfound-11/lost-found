"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

/** How long each slice stays open before the next one takes over. */
const AUTO_MS = 4500;

type StripGalleryProps = {
  items: Media[];
  label: string;
  /** "poster" shows the whole image (no crop) on a blurred backdrop of itself — for posters. */
  fit?: "cover" | "poster";
  className?: string;
};

/**
 * Row of vertical slices; the active one expands to reveal the full image + title.
 * Hover/focus expands on desktop; on touch, first tap expands and second tap opens the viewer.
 * Moves on to the next slice by itself every few seconds while on screen (paused on hover).
 */
export function StripGallery({ items, label, fit = "cover", className }: StripGalleryProps) {
  const poster = fit === "poster";
  const [active, setActive] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);
  // Which strip was open when the pointer went down — so a tap on a closed strip only expands it,
  // even though focus (which also expands) fires before the click.
  const activeOnPress = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const n = items.length;

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-advance; restarts after every change, so a tap or hover always gets a full turn.
  useEffect(() => {
    if (!inView || hovered || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % n), AUTO_MS);
    return () => window.clearTimeout(id);
  }, [active, inView, hovered, viewing, n]);

  return (
    <>
      <ul
        ref={listRef}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        className={cn(
          "flex h-[80svh] max-h-[760px] min-h-[520px] flex-col gap-2 md:h-[72vh] md:flex-row md:gap-3",
          className,
        )}
      >
        {items.map((item, i) => {
          const isActive = i === active;
          return (
            <li
              key={item.src}
              className="relative min-h-0 min-w-0 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]"
              style={{ flexGrow: isActive ? 6 : 1, flexBasis: 0 }}
            >
              <button
                type="button"
                aria-label={`${item.title ?? item.alt} — open image`}
                aria-expanded={isActive}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onPointerDown={() => (activeOnPress.current = active)}
                onFocus={() => setActive(i)}
                onClick={(e) => {
                  // Keyboard clicks (detail 0) act on the current state; pointer clicks on the state at press.
                  const wasOpen = e.detail === 0 ? isActive : activeOnPress.current === i;
                  activeOnPress.current = null;
                  if (wasOpen) setViewing(i);
                  else setActive(i);
                }}
                className="group relative block size-full overflow-hidden rounded-2xl border border-foreground/10 text-left"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 768px) 70vw, 100vw"
                  placeholder="blur"
                  blurDataURL={item.blur}
                  className={cn(
                    "object-cover transition-[transform,filter] duration-[1.2s] ease-[cubic-bezier(0.2,0.7,0.2,1)]",
                    !isActive && "scale-110 grayscale-[0.6] brightness-75",
                    isActive && (poster ? "scale-125 blur-2xl brightness-[0.4]" : "scale-100"),
                  )}
                />
                {poster && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-5 top-5 h-[52%] transition-all duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] md:inset-x-auto md:bottom-8 md:right-8 md:top-8 md:h-auto md:w-[46%]",
                      isActive ? "translate-y-0 opacity-100 delay-200" : "translate-y-6 opacity-0",
                    )}
                  >
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 35vw, 90vw"
                      className="object-contain drop-shadow-[0_20px_40px_rgb(0_0_0/0.6)] md:object-right"
                    />
                  </span>
                )}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent" />

                {/* Collapsed label: vertical title on desktop, horizontal on mobile */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute bottom-4 left-4 flex items-center gap-3 font-display text-sm font-bold uppercase tracking-[0.15em] transition-opacity duration-300 md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:[writing-mode:vertical-rl] md:rotate-180",
                    isActive ? "opacity-0" : "opacity-100 delay-300",
                  )}
                >
                  <span className="font-sans text-[10px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {item.title}
                </span>

                {/* Expanded content */}
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 transition-all duration-500 md:p-8",
                    poster && "md:right-[52%] md:flex-col md:items-start",
                    isActive ? "translate-y-0 opacity-100 delay-300" : "pointer-events-none translate-y-4 opacity-0",
                  )}
                >
                  <span>
                    <span className="block text-xs font-medium tracking-[0.3em] text-accent">
                      {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                    </span>
                    <span className="mt-2 block font-display text-[clamp(1.75rem,4vw,3.5rem)] font-extrabold uppercase leading-[0.9] tracking-tight">
                      {item.title}
                    </span>
                    {item.caption && <span className="mt-2 block text-sm text-foreground/75">{item.caption}</span>}
                    {item.credits && (
                      <span className="mt-4 hidden space-y-1 text-xs uppercase tracking-[0.15em] text-foreground/60 sm:block">
                        {item.credits.map((c) => (
                          <span key={c} className="block">
                            {c}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center gap-2 rounded-full border border-foreground/30 bg-background/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] backdrop-blur transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-background">
                    View
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className="size-3.5">
                      <path d="M4 10V4h6M20 14v6h-6M4 4l7 7M20 20l-7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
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
