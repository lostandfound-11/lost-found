"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

const GAP = 150; // px between cases along the row

/**
 * Posters as cases standing in an isometric row (like a shelf of DVDs). Hover pulls one out,
 * click opens it full screen. Small screens get a swipeable row instead of 3D.
 */
export function CaseShelf({ items, label }: { items: Media[]; label: string }) {
  const [active, setActive] = useState(Math.floor(items.length / 2));
  const [viewing, setViewing] = useState<number | null>(null);
  const mid = (items.length - 1) / 2;

  return (
    <>
      {/* Desktop: 3D shelf */}
      <div className="relative hidden h-[660px] md:block [perspective:2400px]">
        <div
          className="absolute left-1/2 top-[44%] [transform-style:preserve-3d]"
          style={{ transform: "rotateX(-20deg) rotateY(-38deg)" }}
        >
          {items.map((item, i) => {
            const isActive = i === active;
            return (
              <button
                key={item.src}
                type="button"
                aria-label={`Open ${item.alt}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setViewing(i)}
                className="absolute left-0 top-0 block w-[240px] transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] [transform-style:preserve-3d]"
                style={{
                  aspectRatio: `${item.width} / ${item.height}`,
                  transform: `translate(-50%, -50%) translateZ(${(mid - i) * GAP}px) translateY(${isActive ? -90 : 0}px) translateX(${isActive ? -40 : 0}px)`,
                }}
              >
                {/* Cover */}
                <span className="absolute inset-0 overflow-hidden rounded-[3px] shadow-[0_30px_50px_-20px_rgb(0_0_0/0.9)] ring-1 ring-white/25">
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="240px"
                    placeholder="blur"
                    blurDataURL={item.blur}
                    className={cn("object-cover transition duration-500", !isActive && "brightness-[0.65]")}
                  />
                  {/* Case plastic: sheen + hinge */}
                  <span className="absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.28)_0%,transparent_28%,transparent_70%,rgb(255_255_255/0.12)_100%)]" />
                  <span className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-white/35 to-white/5" />
                </span>
                {/* Spine (right side, depth) */}
                <span
                  aria-hidden
                  className="absolute right-0 top-0 h-full w-[16px] origin-right bg-gradient-to-b from-[#2a2622] to-[#121010] ring-1 ring-white/10"
                  style={{ transform: "rotateY(90deg)" }}
                />
              </button>
            );
          })}
        </div>
        <p className="absolute bottom-0 left-0 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          <span className="text-accent">{String(active + 1).padStart(2, "0")}</span> / {String(items.length).padStart(2, "0")} — hover to pull a
          case, click to open
        </p>
      </div>

      {/* Mobile: swipeable row */}
      <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:hidden">
        {items.map((item, i) => (
          <li key={item.src} className="w-[62%] shrink-0 snap-center">
            <button
              type="button"
              onClick={() => setViewing(i)}
              aria-label={`Open ${item.alt}`}
              className="relative block w-full overflow-hidden rounded-[3px] shadow-[0_20px_40px_-15px_rgb(0_0_0/0.9)] ring-1 ring-white/25"
              style={{ aspectRatio: `${item.width} / ${item.height}` }}
            >
              <Image src={item.src} alt="" fill sizes="62vw" placeholder="blur" blurDataURL={item.blur} className="object-cover" />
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
