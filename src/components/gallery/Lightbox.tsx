"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Media } from "./types";

type LightboxProps = {
  items: Media[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  label: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

// Largest box of the media's own shape that fits the stage (room left for the top bar).
const fit = (m: Media): React.CSSProperties => ({
  aspectRatio: `${m.width} / ${m.height}`,
  width: `min(var(--maxw), calc((100svh - 8rem) * ${m.width / m.height}))`,
});

// Neighbour cards beside the main one, by distance from it (sign = side).
const neighbour = (d: number) => {
  const a = Math.abs(d);
  const s = Math.sign(d);
  return a === 1
    ? { transform: `translate(-50%,-50%) translateX(${s * 34}vw) rotateY(${-s * 28}deg) scale(0.8)`, opacity: 0.55, zIndex: 2 }
    : { transform: `translate(-50%,-50%) translateX(${s * 43}vw) rotateY(${-s * 38}deg) scale(0.62)`, opacity: 0.3, zIndex: 1 };
};

/**
 * Full-screen viewer, cover-flow style: the current photo or video large in a glass card, its
 * neighbours fanned in 3D on either side and a soft blurred backdrop of the current picture.
 * Keyboard (←/→/Esc), swipe and clicks on the side cards move through the set.
 */
export function Lightbox({ items, index, onIndexChange, label }: LightboxProps) {
  const open = index !== null;
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      onIndexChange((index + delta + items.length) % items.length);
    },
    [index, items.length, onIndexChange],
  );
  const close = useCallback(() => onIndexChange(null), [onIndexChange]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = document.activeElement as HTMLElement | null;
    root.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open, close, go]);

  if (!open) return null;
  const item = items[index];
  const n = items.length;
  // How many neighbours fit on each side without the same item showing twice.
  const reach = Math.min(2, Math.floor((n - 1) / 2));
  const side = (i: number) => {
    let d = i - index;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  // Portal to <body> so no section's stacking context (z-index, transforms) can sit above it.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${label} — ${item.video || item.youtube ? "video" : "image"} ${index + 1} of ${n}`}
      className="lightbox-in fixed inset-0 z-[90] flex flex-col overflow-hidden bg-background"
      onTouchStart={(e) => {
        // Don't hijack swipes on a video (its controls need them).
        touchX.current = ["VIDEO", "IFRAME"].includes((e.target as HTMLElement).tagName) ? null : e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {/* Backdrop: the current picture, blurred and dimmed */}
      <div aria-hidden key={`bg-${index}`} className="lightbox-in pointer-events-none absolute inset-0 -z-10">
        <Image src={item.src} alt="" fill sizes="40vw" className="scale-125 object-cover opacity-40 blur-3xl saturate-[0.6]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(10_10_10/0.35),rgb(10_10_10/0.92)_75%)]" />
      </div>

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 text-xs uppercase tracking-[0.25em] text-muted sm:px-8">
        <span>
          <span className="text-accent">{pad(index + 1)}</span> / {pad(n)}
          <span className="ml-4 hidden text-foreground/70 sm:inline">{label}</span>
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="group flex items-center gap-3 rounded-full border border-foreground/15 bg-foreground/5 px-4 py-2 text-foreground/80 backdrop-blur-md transition-colors hover:border-accent hover:text-accent"
        >
          Close
          <span aria-hidden className="relative block size-3.5">
            <span className="absolute left-0 top-1/2 h-px w-3.5 rotate-45 bg-current" />
            <span className="absolute left-0 top-1/2 h-px w-3.5 -rotate-45 bg-current" />
          </span>
        </button>
      </div>

      {/* Stage — click the backdrop to close */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-8 [perspective:1600px]" onClick={close}>
        {/* Neighbours, fanned in 3D (desktop) */}
        {items.map((m, i) => {
          const d = side(i);
          if (d === 0 || Math.abs(d) > reach) return null;
          return (
            <button
              key={i}
              type="button"
              aria-label={`Show ${m.title ?? m.alt}`}
              onClick={(e) => {
                e.stopPropagation();
                onIndexChange(i);
              }}
              className="absolute left-1/2 top-1/2 hidden aspect-[3/4] h-[62%] overflow-hidden rounded-[20px] bg-surface p-1.5 ring-1 ring-foreground/15 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:!opacity-90 sm:block"
              style={neighbour(d)}
            >
              <span className="relative block size-full overflow-hidden rounded-[15px]">
                <Image src={m.src} alt="" fill sizes="25vw" className="object-cover" />
              </span>
            </button>
          );
        })}

        {/* Main card */}
        <div
          key={index}
          className="lightbox-img relative z-10 rounded-[24px] border border-foreground/15 bg-foreground/[0.06] p-2 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95)] backdrop-blur-xl md:p-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          {item.youtube ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1&rel=0&modestbranding=1`}
              title={item.title ?? item.alt}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="block aspect-video w-[min(92vw,58vw,calc((100svh-8rem)*16/9))] max-w-[92vw] rounded-[16px] bg-black max-sm:w-[92vw]"
            />
          ) : item.video ? (
            <video
              src={item.video}
              poster={item.src}
              controls
              autoPlay
              playsInline
              aria-label={item.alt}
              // Sized to the video's own shape so the native controls sit under the picture.
              style={fit(item)}
              className="block rounded-[16px] bg-black object-contain [--maxw:92vw] sm:[--maxw:58vw]"
            />
          ) : (
            <span
              className="relative block overflow-hidden rounded-[16px] bg-black [--maxw:92vw] sm:[--maxw:58vw]"
              style={fit(item)}
            >
              <Image src={item.src} alt={item.alt} fill sizes="60vw" placeholder="blur" blurDataURL={item.blur} className="object-contain" />
            </span>
          )}
        </div>
      </div>

    </div>,
    document.body,
  );
}

export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}

export const formatDuration = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;
