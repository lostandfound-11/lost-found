"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

const GAP = 52; // px between cases along the row
const CASE = 230; // px, square jewel case
const DEPTH = 14; // px, case thickness (spine width)
const ROW = 18; // cases on the shelf — the posters repeat to fill it
/** How long each case stays pulled before the next one comes up. */
const PULL_MS = 900;

/**
 * Posters as CD jewel cases packed in a long isometric row. Cases slide up out of the row one after
 * another on their own, like a finger flipping through a shelf; hover takes over and pulls the case
 * under the pointer, click opens it full screen. Small screens get a swipeable row instead of 3D.
 */
export function CaseShelf({ items, label }: { items: Media[]; label: string }) {
  const n = items.length;
  const row = Array.from({ length: ROW }, (_, i) => items[i % n]);
  const [auto, setAuto] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const [slide, setSlide] = useState(0);
  const [touching, setTouching] = useState(false);
  const active = hovered ?? auto;
  const mid = (ROW - 1) / 2;

  useEffect(() => {
    const el = shelfRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Run along the row, near end to far end, then start over.
  useEffect(() => {
    if (!inView || hovered !== null || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setAuto((a) => (a + 1) % ROW), PULL_MS);
    return () => window.clearTimeout(id);
  }, [auto, inView, hovered, viewing]);

  // Mobile: glide to the next case on its own; any touch pauses it and picks up from where you swiped.
  useEffect(() => {
    const el = stripRef.current;
    if (!el || el.offsetParent === null || touching || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => {
      const next = (slide + 1) % n;
      const card = el.children[next] as HTMLElement | undefined;
      if (card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: "smooth" });
      setSlide(next);
    }, 2400);
    return () => window.clearTimeout(id);
  }, [slide, touching, viewing, n]);

  return (
    <>
      {/* Desktop: 3D shelf */}
      <div
        ref={shelfRef}
        onPointerLeave={() => setHovered(null)}
        className="relative hidden h-[620px] overflow-hidden md:block [perspective:2600px]"
      >
        <div
          className="absolute left-1/2 top-[52%] [transform-style:preserve-3d]"
          style={{ transform: "rotateX(-24deg) rotateY(-46deg)" }}
        >
          {row.map((item, i) => {
            const isActive = i === active;
            return (
              <button
                key={i}
                type="button"
                tabIndex={i < n ? 0 : -1}
                aria-label={`Open ${item.alt}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                onClick={() => setViewing(i % n)}
                className="absolute left-0 top-0 block transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] [transform-style:preserve-3d]"
                style={{
                  width: CASE,
                  height: CASE,
                  transform: `translate(-50%, -50%) translateZ(${(mid - i) * GAP}px) translateY(${isActive ? -CASE * 0.45 : 0}px)`,
                }}
              >
                {/* Front: jewel case — black hinge down the left, clear plastic on the other three sides */}
                <span className="absolute inset-0 overflow-hidden rounded-[2px] bg-white/[0.14] shadow-[0_30px_50px_-24px_rgb(0_0_0/0.9)] ring-1 ring-white/50 backdrop-blur-[2px]">
                  {/* Clear plastic frame on three sides: the cover sits a little inside it */}
                  <span className="absolute bottom-[3.5%] left-[9%] right-[3.5%] top-[3.5%] overflow-hidden ring-1 ring-black/40">
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      sizes={`${CASE}px`}
                      placeholder="blur"
                      blurDataURL={item.blur}
                      className={cn("object-cover transition duration-500", !isActive && "brightness-[0.8]")}
                    />
                  </span>
                  {/* Hinge: ridges on the black tray */}
                  <span className="absolute inset-y-0 left-0 w-[9%] bg-[linear-gradient(90deg,#000_0_35%,#262626_35%_45%,#000_45%_70%,#1c1c1c_70%_80%,#000_80%)]" />
                  <span className="absolute inset-y-0 left-[9%] w-px bg-white/30" />
                  <span className="absolute inset-0 bg-[linear-gradient(125deg,rgb(255_255_255/0.32)_0%,transparent_30%,transparent_68%,rgb(255_255_255/0.14)_100%)]" />
                </span>
                {/* Side edge: thin clear plastic, no tray showing */}
                <span
                  aria-hidden
                  className="absolute right-0 top-0 h-full origin-right bg-gradient-to-r from-white/45 via-white/15 to-white/35"
                  style={{ width: DEPTH, transform: "rotateY(90deg)" }}
                />
              </button>
            );
          })}
        </div>
        <p className="absolute bottom-0 left-0 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          <span className="text-accent">{String((active % n) + 1).padStart(2, "0")}</span> /{" "}
          {String(n).padStart(2, "0")} — hover to pull a case, click to open
        </p>
      </div>

      {/* Mobile: swipeable row */}
      <ul
        ref={stripRef}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={(e) => {
          // Resume from the case now in the middle.
          const el = e.currentTarget;
          const mid = el.scrollLeft + el.clientWidth / 2;
          const cards = [...el.children] as HTMLElement[];
          const nearest = cards.reduce(
            (best, c, i) =>
              Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) <
              Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid)
                ? i
                : best,
            0,
          );
          setSlide(nearest);
          window.setTimeout(() => setTouching(false), 1500);
        }}
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 py-6 [scrollbar-width:none] md:hidden"
      >
        {items.map((item, i) => (
          <li key={item.src} className="w-[62%] shrink-0 snap-center">
            <button
              type="button"
              onClick={() => setViewing(i)}
              aria-label={`Open ${item.alt}`}
              className={cn(
                "relative block w-full overflow-hidden rounded-[3px] shadow-[0_20px_40px_-15px_rgb(0_0_0/0.9)] ring-1 ring-white/25 transition-[translate,scale,filter] duration-500",
                i === slide ? "-translate-y-3 scale-100" : "scale-95 brightness-75",
              )}
              style={{ aspectRatio: `${item.width} / ${item.height}` }}
            >
              <Image
                src={item.src}
                alt=""
                fill
                sizes="62vw"
                placeholder="blur"
                blurDataURL={item.blur}
                className="object-cover"
              />
              <span className="absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.25)_0%,transparent_30%)]" />
              <span className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-white/35 to-white/5" />
            </button>
          </li>
        ))}
      </ul>

      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
