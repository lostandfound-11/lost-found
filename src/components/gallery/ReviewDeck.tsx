"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox, PlayIcon, formatDuration } from "./Lightbox";
import type { Media } from "./types";

type ReviewDeckProps = {
  items: Media[];
  label: string;
  className?: string;
};

/** How long each review stays in front before the deck turns on its own. */
const TURN_MS = 4000;

// Cover-flow placement by distance from the active card (sign = side). Further cards sit back,
// smaller and turned towards the centre; anything beyond two steps is hidden.
const placement = (d: number) => {
  const a = Math.abs(d);
  const s = Math.sign(d);
  if (a === 0) return { transform: "none", zIndex: 30 };
  if (a === 1) return { transform: `translateX(${s * 62}%) scale(0.84) rotateY(${-s * 22}deg)`, zIndex: 20 };
  if (a === 2) return { transform: `translateX(${s * 106}%) scale(0.7) rotateY(${-s * 30}deg)`, zIndex: 10 };
  return { transform: `translateX(${s * 130}%) scale(0.6)`, zIndex: 0, visibility: "hidden" as const };
};

/**
 * Audience reviews as a cover flow: frosted-glass cards fanned in 3D that turn on their own and
 * float gently. The front card plays inline, and its corner button opens the full-screen viewer;
 * side cards come to the front first. Turning pauses on hover, while a video plays (inline or full
 * screen) and when the deck is off screen.
 */
export function ReviewDeck({ items, label, className }: ReviewDeckProps) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const n = items.length;
  const turning = inView && !hovered && !playing && viewing === null;

  // Circular distance, so the deck wraps around in both directions.
  const offset = (i: number) => ((i - active + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);

  const select = (i: number) => {
    setActive((i + n) % n);
    setProgress(0);
    setPlaying(false);
  };

  // Drive the front card's <video> from state.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing, active]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className={cn("relative isolate overflow-hidden px-4 pb-8 pt-12 md:pb-10 md:pt-16", className)}
    >
      {/* Soft stage light behind the front card */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_45%_55%_at_50%_42%,rgb(255_255_255/0.09),transparent_70%)]"
      />

      {/* Deck: every card shares one grid cell; transforms fan them out */}
      <ul aria-label={label} className="mx-auto grid w-[min(62vw,300px)] [perspective:1400px]">
        {items.map((item, i) => {
          const d = offset(i);
          const isActive = d === 0;
          return (
            <li
              key={i}
              className="[grid-area:1/1] transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] [transform-style:preserve-3d]"
              style={placement(d)}
            >
              {/* Float wrapper, so the corner button bobs together with its card */}
              <div className="deck-float relative" style={{ animationDelay: `${i * -1.6}s` }}>
                {/* Each card fades itself (`.reveal-fade`): a fading ancestor would switch off the glass blur. */}
                <button
                  type="button"
                  onClick={() => (isActive ? setPlaying((p) => !p) : select(i))}
                  aria-label={isActive ? `${playing ? "Pause" : "Play"} ${item.title}` : `Show ${item.title}`}
                  aria-current={isActive}
                  className="reveal-fade relative block w-full rounded-[24px] border border-foreground/15 bg-[rgb(255_255_255/0.07)] p-2 text-center shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(255_255_255/0.2)] backdrop-blur-xl md:p-2.5"
                >
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-[17px] bg-surface">
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      sizes="300px"
                      placeholder="blur"
                      blurDataURL={item.blur}
                      className="object-cover"
                    />
                    {isActive && item.video && (
                      <video
                        ref={videoRef}
                        src={item.video}
                        playsInline
                        preload="metadata"
                        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
                        onEnded={() => select(active + 1)}
                        className={cn(
                          "absolute inset-0 size-full object-cover transition-opacity duration-500",
                          playing || progress > 0 ? "opacity-100" : "opacity-0",
                        )}
                      />
                    )}
                    {item.duration && (
                      <span className="absolute right-2.5 top-2.5 rounded-full border border-foreground/20 bg-background/40 px-2.5 py-1 font-mono text-[10px] tracking-[0.15em] text-foreground/85 backdrop-blur-md">
                        {formatDuration(item.duration)}
                      </span>
                    )}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-background shadow-[0_10px_30px_rgb(0_0_0/0.4)] transition-all duration-300",
                        isActive && !playing ? "scale-100 opacity-100" : "scale-75 opacity-0",
                      )}
                    >
                      <PlayIcon className="size-5 translate-x-0.5" />
                    </span>
                    {/* Playback progress along the bottom of the front video */}
                    {isActive && (
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-foreground/15">
                        <span className="block h-full origin-left bg-accent" style={{ transform: `scaleX(${progress})` }} />
                      </span>
                    )}
                  </span>
                  <span className="block px-1 pb-1.5 pt-3">
                    <span className="block truncate font-display text-base font-semibold md:text-lg">{item.title}</span>
                    <span className="block truncate text-xs text-foreground/60">{item.caption ?? "Audience review"}</span>
                  </span>
                  {/* Side cards recede into the dark */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-[24px] bg-background transition-opacity duration-700"
                    style={{ opacity: [0, 0.4, 0.65][Math.min(Math.abs(d), 2)] }}
                  />
                </button>

                {/* Full screen — top-left corner of the front card's video */}
                {isActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setViewing(i);
                    }}
                    aria-label={`Watch ${item.title} full screen`}
                    className="absolute left-[18px] top-[18px] flex size-8 items-center justify-center rounded-full border border-foreground/20 bg-background/40 text-foreground/85 backdrop-blur-md transition-colors hover:border-accent hover:bg-accent hover:text-background md:left-5 md:top-5"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className="size-3.5">
                      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Controls: prev · one line per review (the front one fills until the deck turns) · next */}
      <div className="reveal-fade mt-10 flex items-center justify-center gap-5 md:mt-12">
        <ArrowButton label="Previous review" onClick={() => select(active - 1)} flip />
        <div className="flex items-center gap-2">
          {items.map((item, i) => (
            <button key={i} type="button" onClick={() => select(i)} aria-label={`Show ${item.title}`} className="py-3">
              <span
                className={cn(
                  "block h-[3px] overflow-hidden rounded-full bg-foreground/20 transition-all duration-500",
                  i === active ? "w-12" : "w-5 hover:bg-foreground/40",
                )}
              >
                {i === active && (
                  <span
                    key={active}
                    className="deck-timer block h-full origin-left bg-accent"
                    style={{ animationDuration: `${TURN_MS}ms`, animationPlayState: turning ? "running" : "paused" }}
                    onAnimationEnd={() => select(active + 1)}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <ArrowButton label="Next review" onClick={() => select(active + 1)} />
      </div>

      <Lightbox
        items={items}
        index={viewing}
        onIndexChange={(i) => {
          setViewing(i);
          // Keep the deck in step with the viewer, so closing it leaves that review in front.
          if (i !== null) setActive(i);
        }}
        label={label}
      />
    </div>
  );
}

function ArrowButton({ label, onClick, flip }: { label: string; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full border border-foreground/20 text-foreground/80 transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-background"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden className={cn("size-4", flip && "rotate-180")}>
        <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
