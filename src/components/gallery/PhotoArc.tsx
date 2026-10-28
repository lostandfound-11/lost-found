"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

type PhotoArcProps = {
  items: Media[];
  label: string;
  /** Rendered inside the arc (and above the grid on mobile). */
  children: React.ReactNode;
};

// Wheel geometry, in % of the stage width (cqw): the wheel's centre sits low on the stage so only
// its upper arc shows; tiles stand on the rim, each tilted along the curve.
const RADIUS = 38;
const TILE = 10;
/** How long each photo holds the top of the arc, enlarged, before the wheel turns on. */
const STEP_MS = 2600;

/**
 * Photos on the rim of a wheel that arcs over a centred title. The wheel swings into place when
 * scrolled into view, then turns one photo at a time; the photo reaching the top grows into focus
 * (full colour, glow) while the rest stay small and dim. Hover pauses it and lights the hovered
 * tile; click opens the viewer. Falls back to a two-column stack on small screens.
 */
export function PhotoArc({ items, label, children }: PhotoArcProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [step, setStep] = useState(0);
  const n = items.length;
  const focus = ((step % n) + n) % n;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || hovered || viewing !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => window.clearTimeout(id);
  }, [step, inView, hovered, viewing]);

  return (
    <>
      {/* Desktop: the wheel */}
      <div
        ref={stageRef}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        className="group/arc relative hidden aspect-[16/10] w-full overflow-hidden [container-type:size] [mask-image:linear-gradient(to_bottom,#000_72%,transparent)] md:block"
      >
        {/* Title in the hollow of the arc */}
        <div className="pointer-events-none absolute inset-x-0 top-[67%] z-10 flex -translate-y-1/2 justify-center">
          <div className="pointer-events-auto max-w-[36%] text-center">{children}</div>
        </div>

        {/* Wheel centre */}
        <div className="absolute left-1/2 top-[93%]">
          {/* Entrance: swings round into place */}
          <div
            className="transition-[rotate,opacity] duration-[1.6s] ease-[cubic-bezier(0.2,0.7,0.2,1)]"
            style={{ rotate: visible ? "0deg" : "-50deg", opacity: visible ? 1 : 0 }}
          >
            {/* Turns one photo at a time, bringing the next one to the top */}
            <div
              className="transition-[rotate] duration-[1300ms] ease-[cubic-bezier(0.65,0,0.25,1)]"
              style={{ rotate: `${(-360 / n) * step}deg` }}
            >
              {items.map((item, i) => {
                const isFocus = i === focus;
                return (
                  <div
                    key={i}
                    className="absolute"
                    style={{
                      width: `${TILE}cqw`,
                      height: `${TILE}cqw`,
                      left: `${-TILE / 2}cqw`,
                      top: `${-TILE / 2}cqw`,
                      transform: `rotate(${(360 / n) * i}deg) translateY(-${RADIUS}cqw)`,
                      zIndex: isFocus ? 10 : undefined,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setViewing(i)}
                      aria-label={`Open ${item.alt}`}
                      className={cn(
                        "group relative block size-full overflow-hidden rounded-[22%] bg-surface ring-1 transition-[scale,box-shadow,--tw-ring-color] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:scale-125 focus-visible:scale-125",
                        isFocus
                          ? "scale-[1.7] shadow-[0_30px_60px_-15px_rgb(0_0_0/0.9),0_0_50px_rgb(255_255_255/0.2)] ring-foreground/50 hover:scale-[1.7]"
                          : "shadow-[0_14px_30px_-10px_rgb(0_0_0/0.8)] ring-foreground/10",
                      )}
                    >
                      <Image
                        src={item.src}
                        alt=""
                        fill
                        sizes="12vw"
                        placeholder="blur"
                        blurDataURL={item.blur}
                        className={cn(
                          "object-cover transition duration-700 group-hover:brightness-100 group-hover:grayscale-0",
                          isFocus ? "brightness-100 grayscale-0" : "brightness-[0.6] grayscale-[0.5]",
                        )}
                      />
                      {/* Glossy highlight across the top */}
                      <span
                        aria-hidden
                        className="absolute inset-0 bg-[linear-gradient(160deg,rgb(255_255_255/0.18),transparent_45%)]"
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: title then a two-column photo stack */}
      <div className="md:hidden">
        <div className="mb-10 text-center">{children}</div>
        <ul className="columns-2 gap-3">
          {items.map((item, i) => (
            <li key={i} className="mb-3 break-inside-avoid">
              <button
                type="button"
                onClick={() => setViewing(i)}
                aria-label={`Open ${item.alt}`}
                className={cn(
                  "block w-full overflow-hidden rounded-2xl shadow-[0_8px_20px_rgb(0_0_0/0.45)] active:scale-95",
                )}
              >
                <span className="relative block w-full" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="50vw"
                    placeholder="blur"
                    blurDataURL={item.blur}
                    className="object-cover"
                  />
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
