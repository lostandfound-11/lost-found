"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { PlayIcon } from "./Lightbox";
import type { Media } from "./types";

/** A cinema screen with a playlist beside it; YouTube films play right on the screen. */
export function ScreeningRoom({ items }: { items: Media[] }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const film = items[current];

  function select(i: number) {
    setCurrent(i);
    setPlaying(true);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
      {/* Screen */}
      <div className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-y-8 inset-x-0 -z-10 rounded-[48px] md:-inset-8 bg-[radial-gradient(ellipse_at_center,rgb(255_255_255/0.16),transparent_70%)] blur-2xl"
        />
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-foreground/15 bg-black shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)]">
          {playing && film.youtube ? (
            <iframe
              key={film.youtube}
              src={`https://www.youtube-nocookie.com/embed/${film.youtube}?autoplay=1&rel=0&modestbranding=1`}
              title={film.title ?? film.alt}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play ${film.title}`}
              className="group absolute inset-0 block text-left"
            >
              <Image
                key={film.src}
                src={film.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                placeholder="blur"
                blurDataURL={film.blur}
                className="lightbox-img object-cover transition duration-700 group-hover:scale-[1.03]"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
              <span className="absolute left-5 top-5 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-foreground/80 md:left-8 md:top-7 md:text-xs">
                <span className="size-1.5 animate-blink rounded-full bg-crimson" />
                Now showing · {String(current + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}
              </span>
              <span
                aria-hidden
                className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-foreground/40 bg-background/30 backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-background md:size-24"
              >
                <span className="absolute inset-0 animate-ping rounded-full border border-foreground/30 [animation-duration:2.4s]" />
                <PlayIcon className="size-6 translate-x-0.5 md:size-8" />
              </span>
              <span className="absolute inset-x-5 bottom-5 md:inset-x-8 md:bottom-7">
                <span className="block font-display text-[clamp(1.75rem,4.5vw,4rem)] font-extrabold uppercase leading-[0.9] tracking-tight">
                  {film.title}
                </span>
                {film.caption && <span className="mt-2 hidden text-sm text-foreground/75 sm:block">{film.caption}</span>}
              </span>
            </button>
          )}
        </div>
        {/* Seats */}
        <div aria-hidden className="mx-auto mt-6 hidden max-w-[80%] grid-cols-12 gap-1.5 opacity-40 md:grid">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="h-2.5 rounded-t-full bg-foreground/30" />
          ))}
        </div>
      </div>

      {/* Playlist */}
      <div>
        <p className="mb-4 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.3em] text-muted">
          Playlist <span className="tabular-nums">{items.length} films</span>
        </p>
        <ol className="space-y-2">
          {items.map((m, i) => (
            <li key={m.youtube}>
              <button
                type="button"
                onClick={() => select(i)}
                aria-current={i === current}
                className={cn(
                  "group flex w-full items-center gap-4 rounded-xl border p-2 pr-4 text-left transition-colors duration-300",
                  i === current
                    ? "border-accent/60 bg-accent/10"
                    : "border-foreground/10 hover:border-foreground/30 hover:bg-foreground/5",
                )}
              >
                <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg">
                  <Image src={m.src} alt="" fill sizes="112px" className="object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                    <PlayIcon className="size-4" />
                  </span>
                </span>
                <span className="min-w-0">
                  <span className={cn("block font-mono text-[10px] tracking-[0.2em]", i === current ? "text-accent" : "text-muted")}>
                    {String(i + 1).padStart(2, "0")}
                    {i === current && playing ? " · Playing" : ""}
                  </span>
                  <span className="mt-0.5 block truncate font-display text-base font-bold uppercase tracking-tight">
                    {m.title}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        {film.youtube && (
          <a
            href={`https://www.youtube.com/watch?v=${film.youtube}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted transition-colors hover:text-accent"
          >
            Watch on YouTube ↗
          </a>
        )}
      </div>
    </div>
  );
}
