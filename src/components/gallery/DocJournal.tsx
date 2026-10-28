"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { Lightbox, PlayIcon, formatDuration } from "./Lightbox";
import type { Media } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");

const hoverQuery = "(hover: hover) and (prefers-reduced-motion: no-preference)";
const subscribeHover = (fn: () => void) => {
  const mq = window.matchMedia(hoverQuery);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
/** Live video only on mouse devices without reduced motion (saves data on phones). */
const useLivePreviews = () =>
  useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia(hoverQuery).matches,
    () => false,
  );

/**
 * Documentaries as a journal: the current story lies open as a spread (video on the left page,
 * notes on the right) while the others stand edge-on like pages fanned to either side. Click a
 * page, swipe, or use the arrows to turn to it; click the open video to watch with sound.
 */
/** How long each entry stays open before the journal turns to the next. */
const AUTO_MS = 5000;

export function DocJournal({ items, label, notes }: { items: Media[]; label: string; notes?: string[] }) {
  const [active, setActive] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const live = useLivePreviews();
  const ref = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);
  const [hovered, setHovered] = useState(false);

  const go = (i: number) => setActive(Math.max(0, Math.min(items.length - 1, i)));

  // Turn to the next entry on its own every few seconds (back to the first after the last);
  // pauses on hover, while the viewer is open and off screen. Restarts after every manual turn.
  useEffect(() => {
    if (!inView || hovered || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % items.length), AUTO_MS);
    return () => window.clearTimeout(id);
  }, [active, inView, hovered, viewing, items.length]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const current = items[active];

  return (
    <>
      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${label} — ${current.title}, ${active + 1} of ${items.length}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(active + 1);
          if (e.key === "ArrowLeft") go(active - 1);
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipe.current === null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        }}
        className="relative outline-none [--h:min(108vw,460px)] [--half:calc(var(--h)*0.375)] md:[--h:min(46vw,520px)] md:[--half:calc(var(--h)*0.71)]"
      >
        {/* Desk light */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-10 bottom-0 -z-10 bg-[radial-gradient(ellipse_50%_55%_at_50%_45%,rgb(255_255_255/0.12),transparent_70%)]" />

        <div className="relative mx-auto h-(--h) [perspective:2200px]">
          {items.map((item, i) => {
            const o = i - active;
            const side = Math.sign(o);
            const isOpen = o === 0;
            const d = Math.abs(o);
            return (
              <div
                key={item.video}
                className={cn(
                  "absolute left-1/2 top-0 h-full transition-[transform,opacity,width] duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)] [transform-style:preserve-3d]",
                  isOpen ? "w-[calc(var(--h)*0.75)] md:w-[calc(var(--h)*1.42)]" : "w-[calc(var(--h)*0.62)]",
                )}
                style={{
                  zIndex: 50 - d,
                  opacity: d > 5 ? 0 : 1,
                  transformOrigin: side > 0 ? "left center" : side < 0 ? "right center" : "center",
                  transform: isOpen
                    ? "translateX(-50%)"
                    : // Stand the page on its edge just beyond the open spread, fanned like book pages.
                      `translateX(calc(${side > 0 ? "var(--edge)" : "-100% - var(--edge)"} + ${side * (d - 1) * 16}px)) translateZ(${-d * 12}px) rotateY(${side * -72}deg)`,
                  // --edge: half the open spread (--half) + a small gap.
                  ["--edge" as string]: "calc(var(--half) + 14px)",
                }}
              >
                {isOpen ? (
                  <Spread
                    item={item}
                    index={i}
                    total={items.length}
                    note={notes?.[i]}
                    playing={live && inView && viewing === null}
                    onWatch={() => setViewing(i)}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Turn to ${item.title}`}
                    className="relative block size-full overflow-hidden rounded-[18px] border border-foreground/15 bg-surface shadow-[0_20px_40px_rgb(0_0_0/0.6)]"
                  >
                    <Image src={item.src} alt="" fill sizes="20vw" placeholder="blur" blurDataURL={item.blur} className="object-cover brightness-75" />
                    <span className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/40" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-10 flex items-center justify-center gap-3 md:mt-14">
          <RoundButton label="Previous story" disabled={active === 0} onClick={() => go(active - 1)}>
            <path d="M15 5 8 12l7 7" />
          </RoundButton>
          <button
            type="button"
            onClick={() => setViewing(active)}
            className="flex h-12 items-center gap-2.5 rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-[0.18em] text-background transition-colors hover:bg-foreground"
          >
            <PlayIcon className="size-3.5" /> Watch
          </button>
          <RoundButton label="Next story" disabled={active === items.length - 1} onClick={() => go(active + 1)}>
            <path d="m9 5 7 7-7 7" />
          </RoundButton>
        </div>
        <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
          <span className="text-accent">{pad(active + 1)}</span> / {pad(items.length)} · {current.title}
        </p>
      </div>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}

function Spread({
  item,
  index,
  total,
  note,
  playing,
  onWatch,
}: {
  item: Media;
  index: number;
  total: number;
  note?: string;
  playing: boolean;
  onWatch: () => void;
}) {
  return (
    <div className="spread-in flex size-full overflow-hidden rounded-[22px] shadow-[0_40px_80px_-20px_rgb(0_0_0/0.85)]">
      {/* Left page: the film */}
      <button
        type="button"
        onClick={onWatch}
        aria-label={`Watch ${item.title}`}
        className="group relative h-full w-full shrink-0 overflow-hidden bg-black md:w-[52.8%]"
      >
        <Image src={item.src} alt="" fill sizes="(min-width: 768px) 30vw, 70vw" placeholder="blur" blurDataURL={item.blur} className="object-cover" />
        {playing && item.video && (
          <video src={item.video} muted loop autoPlay playsInline aria-hidden className="video-preview absolute inset-0 size-full object-cover" />
        )}
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
        <span className="absolute left-4 top-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-foreground/85">
          <span className={cn("size-1.5 rounded-full bg-crimson", playing && "animate-blink")} />
          {playing ? "Playing" : "Documentary"}
        </span>
        <span
          aria-hidden
          className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/40 bg-background/30 opacity-0 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-background group-hover:opacity-100 max-md:opacity-100"
        >
          <PlayIcon className="size-5 translate-x-0.5" />
        </span>
        {/* Mobile: title on the film itself (the notes page is hidden) */}
        <span className="absolute inset-x-4 bottom-4 text-left md:hidden">
          <span className="block font-mono text-[10px] tracking-[0.25em] text-accent">{pad(index + 1)}</span>
          <span className="block font-display text-xl font-extrabold uppercase leading-tight">{item.title}</span>
        </span>
        {/* Spine shadow */}
        <span aria-hidden className="absolute inset-y-0 right-0 hidden w-8 bg-gradient-to-l from-black/50 to-transparent md:block" />
      </button>

      {/* Right page: journal notes */}
      <div className="relative hidden flex-1 flex-col bg-[#ececec] p-6 text-[#0a0908] md:flex lg:p-8">
        <span aria-hidden className="absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/20 to-transparent" />
        <span aria-hidden className="absolute inset-0 opacity-50 [background:repeating-linear-gradient(180deg,transparent_0_27px,rgb(10_9_8/0.06)_27px_28px)]" />

        <div className="relative flex items-start justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#0a0908]/55">
            Entry {pad(index + 1)} / {pad(total)}
          </p>
          {/* Stamp */}
          <span className="-rotate-12 rounded-md border-2 border-crimson/70 px-2 py-1 font-mono text-[9px] font-bold uppercase leading-tight tracking-[0.15em] text-crimson/80">
            L&amp;F
            <br />
            Docs
          </span>
        </div>

        <h3 className="relative mt-4 font-display text-[clamp(1.5rem,2.6vw,2.5rem)] font-extrabold uppercase leading-[0.95] tracking-tight">
          {item.title}
        </h3>
        <p className="relative mt-4 font-serif text-[clamp(1.1rem,1.6vw,1.5rem)] italic leading-snug text-[#0a0908]/75">
          {note ?? "A real story, filmed as it happened."}
        </p>

        <dl className="relative mt-auto grid grid-cols-2 gap-3 border-t border-[#0a0908]/15 pt-4 font-mono text-[10px] uppercase tracking-[0.2em]">
          <div>
            <dt className="text-[#0a0908]/45">Runtime</dt>
            <dd className="mt-1 text-sm font-bold">{item.duration ? formatDuration(item.duration) : "—"}</dd>
          </div>
          <div>
            <dt className="text-[#0a0908]/45">Format</dt>
            <dd className="mt-1 text-sm font-bold">Documentary</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={onWatch}
          className="relative mt-5 inline-flex items-center gap-2 self-start font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-crimson hover:underline"
        >
          <PlayIcon className="size-3" /> Watch with sound
        </button>
      </div>
    </div>
  );
}

function RoundButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-12 items-center justify-center rounded-full border border-foreground/25 transition-colors hover:border-accent hover:text-accent disabled:opacity-30 disabled:hover:border-foreground/25 disabled:hover:text-current"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
        {children}
      </svg>
    </button>
  );
}
