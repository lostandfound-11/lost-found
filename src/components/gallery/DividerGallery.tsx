"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

// Divider stock, cream → curtain red, in the site palette.
const stock = [
  { bg: "#ececec", ink: "#3c0d12" },
  { bg: "#c9c9c9", ink: "#3c0d12" },
  { bg: "#d98a6a", ink: "#2a0a0d" },
  { bg: "#b8323a", ink: "#f4efe6" },
  { bg: "#8e1b24", ink: "#f4efe6" },
  { bg: "#5c1017", ink: "#f4efe6" },
];
const pad = (n: number) => String(n).padStart(2, "0");

type DividerGalleryProps = {
  items: Media[];
  label: string;
  /** Short code printed on each tab, e.g. "Play" → "PLAY 01". */
  code?: string;
};

/**
 * Items as standing file dividers, side by side with stepped tabs (cream through curtain red).
 * Clicking a divider slides it open and the poster slides out from inside; clicking the poster
 * opens the full-size viewer. On small screens the dividers stack as horizontal bands.
 */
export function DividerGallery({ items, label, code = "No." }: DividerGalleryProps) {
  const [open, setOpen] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);
  const n = items.length;

  return (
    <>
      <ul className="flex h-[min(150vw,760px)] flex-col gap-1.5 md:h-[min(62vw,700px)] md:flex-row md:gap-0">
        {items.map((item, i) => {
          const s = stock[Math.floor((i * (stock.length - 1)) / Math.max(n - 1, 1))];
          const isOpen = i === open;
          // Stepped tabs: each divider's tab ends a little higher than the one to its left.
          const tabH = `${34 - i * (14 / Math.max(n - 1, 1))}%`;
          return (
            <li
              key={item.src}
              className="group/div relative min-h-0 min-w-0 transition-[flex-grow] duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)] md:-ml-3 md:first:ml-0"
              style={{ flexGrow: isOpen ? 4.2 : 1, flexBasis: 0, zIndex: n - i }}
            >
              {/* Tab: the top of the divider bulges right over its neighbour and curves back in */}
              {i < n - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute left-full top-0 hidden w-9 transition-transform duration-500 md:block lg:w-11",
                    !isOpen && "group-hover/div:-translate-y-3",
                  )}
                  style={{ height: tabH }}
                >
                  <span className="block w-full rounded-tr-[18px]" style={{ background: s.bg, height: "calc(100% - 40px)" }} />
                  <svg viewBox="0 0 24 28" preserveAspectRatio="none" className="block h-10 w-full">
                    <path d="M0 0H24C12 0 12 28 0 28Z" fill={s.bg} />
                  </svg>
                </span>
              )}
              <div
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                aria-label={isOpen ? `Open ${item.alt}` : `Slide open ${item.title}`}
                onClick={() => (isOpen ? setViewing(i) : setOpen(i))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (isOpen) setViewing(i);
                    else setOpen(i);
                  }
                }}
                className={cn(
                  "group relative flex size-full cursor-pointer flex-col overflow-hidden md:flex-row rounded-[18px] shadow-[10px_0_24px_-12px_rgb(0_0_0/0.6)] outline-none transition-transform duration-500 focus-visible:ring-2 focus-visible:ring-accent md:rounded-[22px]",
                  !isOpen && "group-hover/div:-translate-y-2 md:group-hover/div:-translate-y-3",
                )}
                style={{ background: s.bg, color: s.ink }}
              >
                {/* Paper grain + edge highlight */}
                <span aria-hidden className="pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply [background:repeating-linear-gradient(100deg,rgb(0_0_0/0.05)_0_1px,transparent_1px_4px)]" />
                <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/30" />

                {/* Label spine: code at the top (on the stepped tab), title + credits at the bottom */}
                <div className={cn("relative z-10 flex shrink-0 flex-row items-center justify-between gap-4 px-5 py-4 md:w-24 md:flex-col md:items-center md:px-0 md:py-8 lg:w-28", i > 0 && "md:ml-9 lg:ml-11")}>
                  <span
                    className="font-mono text-[11px] font-semibold uppercase tracking-[0.3em] md:[writing-mode:vertical-rl]"
                  >
                    {code} {pad(i + 1)}
                  </span>
                  <span className="flex flex-col items-end gap-1 md:flex-row md:items-start md:gap-3 md:[writing-mode:vertical-rl]">
                    <span className="font-display text-lg font-extrabold uppercase leading-none tracking-tight md:text-2xl">{item.title}</span>
                    {item.caption && (
                      <span className="font-mono text-[9px] uppercase tracking-[0.2em] opacity-70 md:text-[10px]">{item.caption}</span>
                    )}
                  </span>
                </div>

                {/* Content that slides out of the divider when it opens */}
                <div
                  className={cn(
                    "relative min-w-0 flex-1 transition-[clip-path,opacity] duration-[900ms] ease-[cubic-bezier(0.7,0,0.2,1)]",
                    isOpen ? "opacity-100 [clip-path:inset(0_0_0_0)]" : "pointer-events-none opacity-0 [clip-path:inset(0_0_0_100%)]",
                  )}
                >
                  <div className="absolute inset-0 overflow-hidden">
                    <Image src={item.src} alt="" fill sizes="70vw" placeholder="blur" blurDataURL={item.blur} className="scale-125 object-cover blur-2xl brightness-50" />
                  </div>
                  <div
                    className={cn(
                      "absolute inset-3 transition-transform delay-200 duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] md:inset-6",
                      isOpen ? "translate-x-0" : "translate-x-[30%]",
                    )}
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(min-width: 768px) 55vw, 90vw"
                      placeholder="blur"
                      blurDataURL={item.blur}
                      className="object-contain drop-shadow-[0_24px_40px_rgb(0_0_0/0.6)] transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                  </div>
                  {item.credits && (
                    <ul className="absolute bottom-4 left-4 hidden space-y-1 rounded-xl bg-black/45 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/85 backdrop-blur md:block">
                      {item.credits.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  )}
                  <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-accent px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-background">
                    View full
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className="size-3.5">
                      <path d="M4 10V4h6M20 14v6h-6M4 4l7 7M20 20l-7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted md:text-[11px]">
        Click a divider to slide it open · click the poster to view
      </p>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
