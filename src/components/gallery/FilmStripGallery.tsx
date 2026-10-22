"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

const perforations =
  "repeating-linear-gradient(90deg, transparent 0 10px, rgb(244 239 230 / 0.7) 10px 22px, transparent 22px 34px)";

/** Frames on a strip of film stock with sprocket holes; each frame opens in the viewer. */
export function FilmStripGallery({ items, label }: { items: Media[]; label: string }) {
  const [viewing, setViewing] = useState<number | null>(null);

  return (
    <>
      <div className="-mx-5 overflow-x-auto [scrollbar-width:none] sm:mx-0">
        <div className="min-w-[720px] rounded-xl bg-[#050505] px-5 py-6 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9)] sm:min-w-0 sm:px-6">
          <div aria-hidden className="h-3 rounded-sm" style={{ background: `${perforations} center / 100% 12px no-repeat` }} />
          <ul className="my-5 grid grid-flow-col auto-cols-fr gap-3 sm:gap-4">
            {items.map((item, i) => (
              <li key={item.src}>
                <button
                  type="button"
                  onClick={() => setViewing(i)}
                  aria-label={`Open ${item.alt}`}
                  className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[4px] ring-1 ring-foreground/10 transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:-translate-y-1.5"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    placeholder="blur"
                    blurDataURL={item.blur}
                    className="object-cover sepia-[0.25] transition duration-700 group-hover:scale-105 group-hover:sepia-0"
                  />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                  <span className="absolute bottom-3 left-3 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/80">
                    {String(i + 1).padStart(2, "0")}A
                  </span>
                  {item.title && (
                    <span className="absolute bottom-3 right-3 max-w-[70%] truncate text-right text-[11px] font-semibold uppercase tracking-[0.15em]">
                      {item.title}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          <div aria-hidden className="h-3 rounded-sm" style={{ background: `${perforations} center / 100% 12px no-repeat` }} />
        </div>
      </div>
      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
