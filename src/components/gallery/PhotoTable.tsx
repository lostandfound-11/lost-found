"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

type Group = { key: string; label: string; items: Media[] };
type Body = { x: number; y: number; r: number; vx: number; vy: number; vr: number };

// Starting spots (percent of the table) around a clear centre, with a tilt each.
const spots = [
  { x: 14, y: 24, r: -8 },
  { x: 38, y: 16, r: 5 },
  { x: 63, y: 18, r: -4 },
  { x: 86, y: 26, r: 7 },
  { x: 12, y: 74, r: 6 },
  { x: 31, y: 80, r: -6 },
  { x: 69, y: 80, r: 4 },
  { x: 88, y: 74, r: -7 },
  { x: 50, y: 86, r: 3 },
];
const pad = (n: number) => String(n).padStart(2, "0");
const FRICTION = 0.92;

/**
 * Prints scattered on a lit table. Grab one to drag it, flick to throw it (it slides, spins and
 * bounces off the edges), tap to open it full size. Switching tabs drops a fresh roll on the table.
 */
export function PhotoTable({ groups, children }: { groups: Group[]; children?: React.ReactNode }) {
  const [tab, setTab] = useState(groups[0].key);
  const [viewing, setViewing] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const group = groups.find((g) => g.key === tab) ?? groups[0];

  const stageRef = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const bodies = useRef<Body[]>([]);
  const z = useRef(10);
  const raf = useRef(0);
  const drag = useRef<{ i: number; dx: number; dy: number; sx: number; sy: number; lx: number; ly: number; lt: number; moved: boolean } | null>(null);

  const paint = useCallback((i: number) => {
    const el = els.current[i];
    const b = bodies.current[i];
    if (!el || !b) return;
    el.style.transform = `translate3d(${b.x - el.offsetWidth / 2}px, ${b.y - el.offsetHeight / 2}px, 0) rotate(${b.r}deg)`;
  }, []);

  // Lay the roll out on its starting spots (and again whenever the table is resized).
  const layout = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const { width: W, height: H } = stage.getBoundingClientRect();
    bodies.current = group.items.map((_, i) => {
      const s = spots[i % spots.length];
      // Keep each print fully on the table.
      const hw = (els.current[i]?.offsetWidth ?? 0) / 2;
      const hh = (els.current[i]?.offsetHeight ?? 0) / 2;
      const x = Math.min(Math.max((s.x / 100) * W, hw + 8), W - hw - 8);
      const y = Math.min(Math.max((s.y / 100) * H, hh + 8), H - hh - 8);
      return { x, y, r: s.r, vx: 0, vy: 0, vr: 0 };
    });
    group.items.forEach((_, i) => paint(i));
  }, [group.items, paint]);

  useLayoutEffect(() => {
    layout();
    const ro = new ResizeObserver(layout);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [layout]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Inertia after a throw: slide, spin, bounce off the table edges, settle.
  const fling = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const step = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      let moving = false;
      bodies.current.forEach((b, i) => {
        if (drag.current?.i === i) return;
        if (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) < 0.05) return;
        moving = true;
        b.x += b.vx;
        b.y += b.vy;
        b.r += b.vr;
        b.vx *= FRICTION;
        b.vy *= FRICTION;
        b.vr *= FRICTION;
        const el = els.current[i];
        const hw = (el?.offsetWidth ?? 0) / 2;
        const hh = (el?.offsetHeight ?? 0) / 2;
        if (b.x < hw || b.x > W - hw) {
          b.x = Math.min(Math.max(b.x, hw), W - hw);
          b.vx *= -0.55;
          b.vr *= -0.6;
        }
        if (b.y < hh || b.y > H - hh) {
          b.y = Math.min(Math.max(b.y, hh), H - hh);
          b.vy *= -0.55;
          b.vr *= -0.6;
        }
        paint(i);
      });
      if (moving) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [paint]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>, i: number) {
    const stage = stageRef.current;
    const el = els.current[i];
    const b = bodies.current[i];
    if (!stage || !el || !b) return;
    el.setPointerCapture(e.pointerId);
    const rect = stage.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    b.vx = b.vy = b.vr = 0;
    drag.current = { i, dx: px - b.x, dy: py - b.y, sx: e.clientX, sy: e.clientY, lx: px, ly: py, lt: e.timeStamp, moved: false };
    z.current += 1;
    el.style.zIndex = String(z.current);
    el.dataset.lifted = "";
    setTouched(true);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    const stage = stageRef.current;
    if (!d || !stage) return;
    const rect = stage.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true;
    const b = bodies.current[d.i];
    const now = e.timeStamp;
    const dt = Math.max(now - d.lt, 1);
    // Velocity in px per frame (~16ms), smoothed.
    b.vx = b.vx * 0.5 + ((px - d.lx) / dt) * 16 * 0.5;
    b.vy = b.vy * 0.5 + ((py - d.ly) / dt) * 16 * 0.5;
    b.x = Math.min(Math.max(px - d.dx, 0), rect.width);
    b.y = Math.min(Math.max(py - d.dy, 0), rect.height);
    b.r += b.vx * 0.08; // drag tilts the print a little
    d.lx = px;
    d.ly = py;
    d.lt = now;
    paint(d.i);
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const el = els.current[d.i];
    delete el?.dataset.lifted;
    el?.releasePointerCapture(e.pointerId);
    drag.current = null;
    if (!d.moved) {
      setViewing(d.i);
      return;
    }
    const b = bodies.current[d.i];
    b.vr = b.vx * 0.35;
    fling();
  }

  return (
    <div>
      <div role="tablist" aria-label="Photography" className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:justify-center sm:px-0">
        {groups.map((g, i) => {
          const selected = g.key === tab;
          return (
            <button
              key={g.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(g.key)}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300",
                selected ? "border-accent bg-accent text-background" : "border-foreground/20 text-foreground/80 hover:border-foreground/50",
              )}
            >
              <span className={cn("font-mono text-[10px]", selected ? "text-background/60" : "text-muted")}>{pad(i + 1)}</span>
              {g.label}
            </button>
          );
        })}
      </div>

      {/* The table */}
      <div
        ref={stageRef}
        className="relative aspect-[3/5] w-full overflow-hidden rounded-[28px] border border-foreground/10 bg-[#15110d] shadow-[inset_0_0_120px_rgb(0_0_0/0.8)] sm:aspect-[4/3] lg:aspect-[16/9]"
      >
        {/* Lamp light + felt texture */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_65%_at_50%_45%,rgb(244_183_64/0.16),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.15] [background:repeating-linear-gradient(115deg,rgb(255_255_255/0.04)_0_2px,transparent_2px_5px)]" />

        {/* Centre title (prints can be thrown over it) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
          <div>
            <p className={cn("mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-accent transition-opacity duration-700 md:text-[11px]", touched && "opacity-0")}>
              ✋ Drag · flick to throw · tap to open
            </p>
            {children}
          </div>
        </div>

        {group.items.map((item, i) => (
          <div
            key={`${group.key}-${item.src}`}
            ref={(el) => {
              els.current[i] = el;
            }}
            onPointerDown={(e) => onPointerDown(e, i)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setViewing(i))}
            role="button"
            tabIndex={0}
            aria-label={`Open ${item.alt}`}
            className="table-print absolute left-0 top-0 w-[34%] cursor-grab touch-none select-none outline-none active:cursor-grabbing sm:w-[19%] lg:w-[13%]"
            style={{ zIndex: i + 1 }}
          >
            <div className="table-drop" style={{ animationDelay: `${i * 70}ms` }}>
              <div className="print-body bg-[#f3ede1] p-[5%] pb-[16%] shadow-[0_10px_24px_rgb(0_0_0/0.55)] transition-[transform,box-shadow] duration-200">
                <div className="relative overflow-hidden" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    draggable={false}
                    sizes="(min-width: 1024px) 13vw, (min-width: 640px) 19vw, 34vw"
                    placeholder="blur"
                    blurDataURL={item.blur}
                    className="pointer-events-none object-cover"
                  />
                </div>
                <p className="mt-[6%] font-serif text-[clamp(0.7rem,1.1vw,1rem)] italic leading-none text-[#0a0908]/65">
                  No. {pad(i + 1)} · {group.label}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Lightbox items={group.items} index={viewing} onIndexChange={setViewing} label={group.label} />
    </div>
  );
}
