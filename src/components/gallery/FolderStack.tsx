"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

type Look = {
  /** Folder colour, and a slightly lighter shade for the front cover. */
  bg: string;
  cover: string;
  ink: string;
  /** Where the tab sits along the top edge. */
  tab: React.CSSProperties;
  /** Horizontal inset so the stack isn't a perfect column. */
  inset: string;
};

// The site palette as folder stock: ivory paper, warm sand, curtain red, maroon.
const looks: Look[] = [
  { bg: "#dedede", cover: "#ececec", ink: "#0a0908", tab: { left: "6%" }, inset: "0%" },
  { bg: "#9e9e9e", cover: "#b5b5b5", ink: "#0a0908", tab: { right: "8%" }, inset: "1.5%" },
  { bg: "#93202a", cover: "#a8262f", ink: "#f4efe6", tab: { left: "30%" }, inset: "3%" },
  { bg: "#360b10", cover: "#451017", ink: "#f4efe6", tab: { right: "22%" }, inset: "0.5%" },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Smooth S-curve shoulder that joins a folder tab to the folder's top edge. */
function Shoulder({ colour, flip }: { colour: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 28 10"
      preserveAspectRatio="none"
      className={cn("h-full w-6 shrink-0 md:w-8", flip && "-scale-x-100")}
    >
      <path d="M0 10C14 10 10 0 28 0V10Z" fill={colour} />
    </svg>
  );
}

/**
 * Workshop stills filed in a stack of real-looking tabbed folders. Each folder has a back panel
 * with a tab, a photo print tucked inside, and a front cover. Rear folders show only their tabs;
 * hover lifts one, a click pulls it to the front and slides its print up out of the folder.
 * Clicking the print opens the full-size viewer.
 */
export function FolderStack({ items, label, tabs }: { items: Media[]; label: string; tabs?: string[] }) {
  const [active, setActive] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const n = items.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Front-to-back: the active folder in front, the others keep their filing order behind it.
  const order = [active, ...Array.from({ length: n }, (_, i) => i).filter((i) => i !== active)];

  return (
    <>
      <div
        ref={ref}
        className="relative h-[min(118vw,560px)] [--step:44px] [--tab:40px] md:h-[min(62vw,760px)] md:[--step:58px] md:[--tab:52px]"
      >
        {/* Desk light */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-16 bottom-0 -z-10 bg-[radial-gradient(ellipse_55%_60%_at_50%_60%,rgb(255_255_255/0.1),transparent_70%)]" />

        {items.map((item, i) => {
          const depth = order.indexOf(i); // 0 = front
          const look = looks[i % looks.length];
          const isFront = depth === 0;
          const title = tabs?.[i] ?? `Still ${pad(i + 1)}`;
          return (
            <div
              key={item.src}
              className={cn(
                "group/folder absolute bottom-0 transition-[top,opacity,translate] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]",
                shown ? "opacity-100" : "-translate-y-20 opacity-0",
                !isFront && "hover:-translate-y-3",
              )}
              style={{
                zIndex: n - depth,
                left: look.inset,
                right: look.inset,
                top: `calc(var(--tab) + var(--step) * ${n - 1 - depth})`,
                transitionDelay: shown ? undefined : `${(n - 1 - depth) * 120}ms`,
              }}
            >
              {/* ── Tab ── */}
              <button
                type="button"
                onClick={() => (isFront ? setViewing(i) : setActive(i))}
                aria-label={isFront ? `Open ${item.alt}` : `Pull out folder: ${title}`}
                className="absolute bottom-[calc(100%-1px)] flex h-(--tab) items-stretch"
                style={look.tab}
              >
                <Shoulder colour={look.bg} />
                <span
                  className="flex items-center gap-2 whitespace-nowrap rounded-t-[14px] px-4 font-display text-sm font-semibold tracking-tight md:px-8 md:text-xl"
                  style={{ background: look.bg, color: look.ink }}
                >
                  <span className="font-mono text-[9px] font-normal opacity-55 md:text-[11px]">{pad(i + 1)}</span>
                  {title}
                </span>
                <Shoulder colour={look.bg} flip />
              </button>

              {/* ── Back panel ── */}
              <div
                className="absolute inset-0 rounded-[10px] rounded-tl-[14px] rounded-tr-[14px] shadow-[0_-10px_24px_-14px_rgb(0_0_0/0.8)]"
                style={{ background: look.bg }}
                onClick={() => !isFront && setActive(i)}
              >
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-40 mix-blend-multiply [background:repeating-linear-gradient(112deg,rgb(0_0_0/0.06)_0_1px,transparent_1px_4px)]" />
                <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-[inherit] bg-white/30" />
              </div>

              {/* ── Print tucked inside (only the front folder's is pulled up) ── */}
              <div className="pointer-events-none absolute inset-x-0 -top-[5%] bottom-[12%] flex justify-center px-[4%]">
                <button
                  type="button"
                  key={isFront ? `print-${i}-front` : `print-${i}`}
                  onClick={() => setViewing(i)}
                  tabIndex={isFront ? 0 : -1}
                  aria-label={`Open ${item.alt}`}
                  className={cn(
                    "group/print relative aspect-[3/2] h-full max-w-full bg-[#f2f2f2] p-[0.8%] pb-[2.5%] shadow-[0_14px_30px_rgb(0_0_0/0.45)]",
                    isFront ? "print-rise pointer-events-auto -rotate-[0.6deg]" : "opacity-0",
                  )}
                  style={{ aspectRatio: `${item.width} / ${item.height}` }}
                >
                  <span className="relative block size-full overflow-hidden">
                    <Image
                      src={item.src}
                      alt=""
                      fill
                      sizes="(min-width: 1400px) 1150px, 90vw"
                      placeholder="blur"
                      blurDataURL={item.blur}
                      className="object-cover transition-transform duration-[1.2s] group-hover/print:scale-105"
                    />
                    <span aria-hidden className="absolute inset-0 bg-[linear-gradient(120deg,rgb(255_255_255/0.14),transparent_35%)]" />
                  </span>
                </button>
              </div>

              {/* ── Front cover (covers the bottom of the print) ── */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] rounded-[10px] drop-shadow-[0_-10px_14px_rgb(0_0_0/0.35)] md:h-[24%]"
                style={{ color: look.ink }}
              >
                {/* Cover with a thumb notch cut into the top edge */}
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-[inherit] [mask:radial-gradient(circle_20px_at_50%_0,transparent_97%,#000)] md:[mask:radial-gradient(circle_34px_at_50%_0,transparent_97%,#000)]"
                  style={{ background: look.cover }}
                >
                  <span className="absolute inset-0 rounded-[inherit] opacity-40 mix-blend-multiply [background:repeating-linear-gradient(112deg,rgb(0_0_0/0.06)_0_1px,transparent_1px_4px)]" />
                  <span className="absolute inset-x-0 top-0 h-px bg-white/40" />
                </span>
                {isFront && (
                  <div className="cover-in relative flex h-full items-end justify-between gap-4 p-4 pt-6 md:p-7">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-60 md:text-[11px]">
                        File {pad(i + 1)} / {pad(n)}
                        <span className="hidden md:inline"> · {item.title ?? label}</span>
                      </p>
                      <p className="mt-1 font-display text-2xl font-extrabold leading-none tracking-tight md:mt-2 md:text-5xl">
                        {title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewing(i)}
                      className="pointer-events-auto flex shrink-0 items-center gap-2 rounded-full bg-accent px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-background transition-colors hover:bg-foreground md:px-5"
                    >
                      View full
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden className="size-3.5">
                        <path d="M4 10V4h6M20 14v6h-6M4 4l7 7M20 20l-7-7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted md:text-[11px]">
        Click a tab to pull a folder · click the print to view
      </p>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
