"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox, PlayIcon, formatDuration } from "./Lightbox";
import type { Media } from "./types";

type VideoGalleryProps = {
  items: Media[];
  label: string;
  /** "feature" = cards in their own shape on one row, "reel" = tall 9:16 cards. */
  variant?: "feature" | "reel";
  /** Reel columns on large screens. */
  columns?: 3 | 4;
  className?: string;
};

/**
 * Video cards: poster + play button; on desktop hover a muted preview plays in place.
 * Clicking opens the viewer with sound and controls.
 */
export function VideoGallery({ items, label, variant = "feature", columns = 4, className }: VideoGalleryProps) {
  const [viewing, setViewing] = useState<number | null>(null);
  const [previewing, setPreviewing] = useState<number | null>(null);
  const reel = variant === "reel";

  return (
    <>
      <ul
        className={cn(
          reel && "grid grid-cols-2 gap-4 md:gap-6",
          reel && (columns === 3 ? "sm:grid-cols-3" : "lg:grid-cols-4"),
          !reel && "flex flex-col gap-4 md:flex-row md:gap-6",
          className,
        )}
      >
        {items.map((item, i) => (
          <li
            key={item.video}
            // Feature cards keep each video's own shape; growing by aspect ratio gives equal heights in a row.
            style={reel ? undefined : { flex: `${item.width / item.height} 1 0%` }}
          >
            <button
              type="button"
              onClick={() => setViewing(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPreviewing(i)}
              onPointerLeave={() => setPreviewing((p) => (p === i ? null : p))}
              aria-label={`Play ${item.title ?? item.alt}`}
              className={cn(
                "group relative block w-full overflow-hidden rounded-2xl border border-foreground/10 bg-surface text-left",
                reel && "aspect-[9/16]",
              )}
              style={reel ? undefined : { aspectRatio: `${item.width} / ${item.height}` }}
            >
              <Image
                src={item.src}
                alt=""
                fill
                sizes={reel ? `(min-width: 1024px) ${columns === 3 ? 33 : 25}vw, 50vw` : "(min-width: 768px) 50vw, 100vw"}
                placeholder="blur"
                blurDataURL={item.blur}
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              {previewing === i && viewing === null && item.video && (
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
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-background/30" />

              {/* REC-style top row */}
              <span aria-hidden className="absolute inset-x-4 top-4 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.25em] text-foreground/80 md:inset-x-5 md:top-5">
                <span className="flex items-center gap-2">
                  <span className={cn("size-1.5 rounded-full bg-crimson", previewing === i && "animate-blink")} />
                  {item.badge ?? (reel ? "Review" : "Video")}
                </span>
                {item.duration && <span className="tabular-nums">{formatDuration(item.duration)}</span>}
              </span>

              {/* Play button */}
              <span
                aria-hidden
                className={cn(
                  "absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/40 bg-background/30 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-background",
                  reel ? "size-14" : "size-12 md:size-20",
                )}
              >
                <span className="absolute inset-0 animate-ping rounded-full border border-foreground/30 [animation-duration:2.4s]" />
                <PlayIcon className={cn("translate-x-0.5", reel ? "size-5" : "size-5 md:size-7")} />
              </span>

              <span className="absolute inset-x-4 bottom-4 md:inset-x-5 md:bottom-5">
                <span
                  className={cn(
                    "block font-display font-extrabold uppercase leading-[0.95] tracking-tight",
                    reel ? "text-base md:text-xl" : "text-xl md:text-4xl",
                  )}
                >
                  {item.title}
                </span>
                {item.caption && <span className="mt-1 block text-xs text-foreground/70 md:text-sm">{item.caption}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
