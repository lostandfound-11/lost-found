"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

// Hand-placed spots (percent of the stage) that keep the centre clear for the title.
// x/y = centre point, w = width, r = rotation, d = parallax depth.
const spots = [
  { x: 8, y: 13, w: 11, r: -4, d: 0.6 },
  { x: 24, y: 9, w: 9, r: 3, d: 1 },
  { x: 41, y: 12, w: 10, r: -2, d: 0.4 },
  { x: 59, y: 8, w: 9, r: 4, d: 0.8 },
  { x: 76, y: 12, w: 11, r: -3, d: 0.5 },
  { x: 92, y: 16, w: 9, r: 2, d: 0.9 },
  { x: 7, y: 40, w: 10, r: 3, d: 0.9 },
  { x: 22, y: 36, w: 12, r: -2, d: 0.5 },
  { x: 79, y: 36, w: 12, r: 3, d: 0.6 },
  { x: 94, y: 45, w: 9, r: -4, d: 1 },
  { x: 10, y: 65, w: 11, r: -3, d: 0.5 },
  { x: 25, y: 66, w: 9, r: 4, d: 0.8 },
  { x: 76, y: 64, w: 10, r: -2, d: 0.9 },
  { x: 92, y: 70, w: 11, r: 3, d: 0.4 },
  { x: 8, y: 90, w: 9, r: 2, d: 1 },
  { x: 31, y: 89, w: 11, r: -3, d: 0.6 },
  { x: 53, y: 87, w: 10, r: 2, d: 0.8 },
  { x: 73, y: 90, w: 9, r: -4, d: 0.5 },
  { x: 91, y: 92, w: 10, r: 3, d: 0.7 },
];

type ScatterGalleryProps = {
  items: Media[];
  label: string;
  /** Rendered in the clear centre of the collage (and above the grid on mobile). */
  children: React.ReactNode;
};

/**
 * Photos scattered like prints on a table around a centred title. They spill out from the
 * centre when scrolled into view, drift with the mouse, and open in the viewer on click.
 * Falls back to a two-column photo stack on small screens.
 */
export function ScatterGallery({ items, label, children }: ScatterGalleryProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const placed = items.slice(0, spots.length);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    stageRef.current.style.setProperty("--mx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    stageRef.current.style.setProperty("--my", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  }

  return (
    <>
      {/* Desktop: scattered collage */}
      <div
        ref={stageRef}
        onPointerMove={onPointerMove}
        className="relative hidden aspect-[16/10] w-full [container-type:size] md:block"
      >
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="pointer-events-auto max-w-[36%] text-center">{children}</div>
        </div>

        {placed.map((item, i) => {
          const s = spots[i];
          // Portraits read taller, so slim them down; widen landscapes to balance.
          const width = s.w * (item.height > item.width ? 0.82 : 1.15);
          return (
            <div
              key={item.src}
              className="absolute transition-transform duration-500 ease-out hover:z-30"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${width}%`,
                transform: `translate(-50%, -50%) translate(calc(var(--mx, 0) * ${s.d * -18}px), calc(var(--my, 0) * ${s.d * -18}px))`,
              }}
            >
              <div
                className="transition-[transform,opacity] duration-[1.1s] ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                style={{
                  transitionDelay: `${i * 45}ms`,
                  transform: visible
                    ? "none"
                    : `translate(calc(${50 - s.x} * 1cqw), calc(${50 - s.y} * 1cqh)) scale(0.3)`,
                  opacity: visible ? 1 : 0,
                }}
              >
                <button
                  type="button"
                  onClick={() => setViewing(i)}
                  aria-label={`Open ${item.alt}`}
                  className="group block w-full bg-[#f3ede1] p-[5%] pb-[14%] shadow-[0_10px_30px_rgb(0_0_0/0.5)] transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:scale-[1.6] hover:!rotate-0 focus-visible:scale-[1.6] focus-visible:!rotate-0"
                  style={{ rotate: `${s.r}deg` }}
                >
                  <span className="relative block w-full overflow-hidden" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="20vw"
                      placeholder="blur"
                      blurDataURL={item.blur}
                      className="object-cover grayscale-[0.35] transition duration-500 group-hover:grayscale-0"
                    />
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile: title then a two-column photo stack */}
      <div className="md:hidden">
        <div className="mb-10 text-center">{children}</div>
        <ul className="columns-2 gap-3">
          {items.map((item, i) => (
            <li key={item.src} className="mb-3 break-inside-avoid">
              <button
                type="button"
                onClick={() => setViewing(i)}
                aria-label={`Open ${item.alt}`}
                className={cn(
                  "block w-full bg-[#f3ede1] p-1.5 pb-5 shadow-[0_8px_20px_rgb(0_0_0/0.45)] active:scale-95",
                  i % 3 === 0 ? "-rotate-2" : i % 3 === 1 ? "rotate-1" : "rotate-2",
                )}
              >
                <span className="relative block w-full overflow-hidden" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
                  <Image src={item.src} alt={item.alt} fill sizes="50vw" placeholder="blur" blurDataURL={item.blur} className="object-cover" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Lightbox items={items} index={viewing} onIndexChange={setViewing} label={label} />
    </>
  );
}
