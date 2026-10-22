"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { Media } from "./types";

type LightboxProps = {
  items: Media[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  label: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Full-screen image viewer: arrows, keyboard (←/→/Esc), swipe, and a thumbnail strip. */
export function Lightbox({ items, index, onIndexChange, label }: LightboxProps) {
  const open = index !== null;
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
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

  // Keep the active thumbnail in view.
  useEffect(() => {
    if (index === null) return;
    thumbsRef.current
      ?.querySelector<HTMLElement>(`[data-thumb="${index}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  if (!open) return null;
  const item = items[index];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${label} — ${items[index].video || items[index].youtube ? "video" : "image"} ${index + 1} of ${items.length}`}
      className="lightbox-in fixed inset-0 z-[90] flex flex-col bg-background/[0.97] backdrop-blur-sm"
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
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-4 text-xs uppercase tracking-[0.25em] text-muted sm:px-8">
        <span>
          <span className="text-accent">{pad(index + 1)}</span> / {pad(items.length)}
          <span className="ml-4 hidden text-foreground/70 sm:inline">{label}</span>
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="group flex items-center gap-3 p-2 text-foreground/80 transition-colors hover:text-accent"
        >
          Close
          <span aria-hidden className="relative block size-4">
            <span className="absolute left-0 top-1/2 h-px w-4 rotate-45 bg-current" />
            <span className="absolute left-0 top-1/2 h-px w-4 -rotate-45 bg-current" />
          </span>
        </button>
      </div>

      {/* Stage — click the backdrop to close */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={close}>
        <div
          key={item.src}
          className="lightbox-img relative flex h-full w-full items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          {item.youtube ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1&rel=0&modestbranding=1`}
              title={item.title ?? item.alt}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="aspect-video max-h-full w-full max-w-[min(100%,calc((100svh-15rem)*16/9))] rounded-lg bg-black"
            />
          ) : item.video ? (
            <video
              src={item.video}
              poster={item.src}
              controls
              autoPlay
              playsInline
              aria-label={item.alt}
              // Sized to the video's own shape so the native controls sit under the picture, not across the screen.
              style={{ aspectRatio: `${item.width} / ${item.height}` }}
              className="h-full max-h-full w-auto max-w-full rounded-lg bg-black object-contain"
            />
          ) : (
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="100vw"
              placeholder="blur"
              blurDataURL={item.blur}
              className="object-contain"
            />
          )}
        </div>

        {items.length > 1 && (
          <>
            <NavButton side="left" onClick={() => go(-1)} />
            <NavButton side="right" onClick={() => go(1)} />
          </>
        )}
      </div>

      {/* Caption */}
      <div className="min-h-14 px-5 pt-4 text-center sm:px-8">
        {item.title && <p className="font-display text-lg font-bold uppercase tracking-tight md:text-xl">{item.title}</p>}
        {item.caption && <p className="mt-1 text-sm text-muted">{item.caption}</p>}
      </div>

      {/* Thumbnails */}
      {items.length > 1 && (
        <div ref={thumbsRef} className="flex gap-2 overflow-x-auto px-5 pb-5 pt-3 [scrollbar-width:none] sm:justify-center sm:px-8">
          {items.map((m, i) => (
            <button
              key={m.src}
              type="button"
              data-thumb={i}
              aria-label={`Show ${m.video || m.youtube ? "video" : "image"} ${i + 1}`}
              aria-current={i === index}
              onClick={() => onIndexChange(i)}
              className={cn(
                "relative h-12 w-16 shrink-0 overflow-hidden rounded-md transition-all duration-300 md:h-14 md:w-20",
                i === index ? "opacity-100 ring-2 ring-accent" : "opacity-40 hover:opacity-80",
              )}
            >
              <Image src={m.src} alt="" fill sizes="80px" className="object-cover" />
              {(m.video || m.youtube) && (
                <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <PlayIcon className="size-4" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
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

function NavButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={side === "left" ? "Previous image" : "Next image"}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "absolute top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/20 bg-background/60 backdrop-blur transition-colors hover:border-accent hover:text-accent sm:flex md:size-14",
        side === "left" ? "left-4 md:left-6" : "right-4 md:right-6",
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden className="size-5">
        <path d={side === "left" ? "M15 5 8 12l7 7" : "m9 5 7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
