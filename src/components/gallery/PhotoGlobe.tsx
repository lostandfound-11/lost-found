"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Lightbox } from "./Lightbox";
import type { Media } from "./types";

type Group = { key: string; label: string; items: Media[] };

const pad = (n: number) => String(n).padStart(2, "0");
/** Magnification at the centre of the globe. */
const ZOOM = 1.28;
/** How long each featured photo stays enlarged. */
const FEATURE_MS = 2400;
/** Extra scale for the featured photo. */
const FEATURE_BOOST = 1.4;

// Four size tiers laid out so no two neighbours (across, down or diagonal) share a size.
const TIER_PATTERN = [
  [3, 0, 2, 1],
  [1, 2, 0, 3],
  [0, 3, 1, 2],
  [2, 1, 3, 0],
];
const tierOf = (c: number, r: number) => TIER_PATTERN[r % 4][c % 4];
/** Scale per tier: small, medium, large, extra large. */
const TIER_SCALE = [0.56, 0.72, 0.86, 1];
/** Frame per tier, as a share of the cell: tall, square, wide, tall. */
const TIER_FRAME = [
  { width: "78%", height: "100%" },
  { width: "100%", height: "84%" },
  { width: "100%", height: "70%" },
  { width: "100%", height: "100%" },
];

/**
 * Photography seen through a camera viewfinder: a fisheye "globe" of photos — an endless grid that
 * bulges toward you in the middle and shrinks into darkness at the edges. It drifts on its own,
 * can be dragged/flicked in any direction, and a click opens a photo. Tabs pick the roll.
 */
export function PhotoGlobe({ groups }: { groups: Group[] }) {
  const tabs: Group[] = [{ key: "all", label: "All", items: groups.flatMap((g) => g.items) }, ...groups];
  const [tab, setTab] = useState("all");
  const [viewing, setViewing] = useState<number | null>(null);
  const active = tabs.findIndex((t) => t.key === tab);
  const group = tabs[active];

  return (
    <div>
      {/* Roll tabs */}
      <div role="tablist" aria-label="Photography" className="-mx-5 mb-6 flex gap-6 overflow-x-auto border-b border-foreground/10 px-5 [scrollbar-width:none] sm:mx-0 sm:gap-10 sm:px-0">
        {tabs.map((t, i) => {
          const selected = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(t.key)}
              className={cn(
                "relative flex shrink-0 items-baseline gap-2.5 pb-4 text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-300 md:text-sm",
                selected ? "text-foreground" : "text-muted hover:text-foreground/80",
              )}
            >
              <span className={cn("font-mono text-[10px]", selected ? "text-accent" : "text-muted/70")}>{pad(i + 1)}</span>
              {t.label}
              <span className="font-mono text-[10px] text-muted">({pad(t.items.length)})</span>
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]",
                  selected ? "scale-x-100" : "scale-x-0",
                )}
              />
            </button>
          );
        })}
      </div>

      <Globe key={group.key} items={group.items} label={group.label} onOpen={setViewing} />

      <Lightbox items={group.items} index={viewing} onIndexChange={setViewing} label={group.label} />
    </div>
  );
}

function Globe({ items, label, onOpen }: { items: Media[]; label: string; onOpen: (i: number) => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const state = useRef({ x: 0, y: 0, vx: -0.35, vy: -0.15, W: 0, H: 0, cw: 200, ch: 240, dragging: false });
  const feature = useRef({ tile: -1, since: 0, boost: [] as number[] });
  const drag = useRef<{ sx: number; sy: number; lx: number; ly: number; lt: number; moved: boolean; tile: number | null } | null>(null);
  const [grid, setGrid] = useState({ cols: 8, rows: 6, cw: 210, ch: 252 });

  // Size the grid so it always wraps past the visible area.
  const measure = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const W = el.clientWidth;
    const H = el.clientHeight;
    const cw = W < 640 ? 104 : W < 1024 ? 150 : 180;
    const ch = Math.round(cw * 1.2);
    Object.assign(state.current, { W, H, cw, ch });
    setGrid({ cols: Math.ceil(W / cw) + 2, rows: Math.ceil(H / ch) + 2, cw, ch });
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [measure]);

  // Animation loop: drift / inertia + fisheye projection of every tile.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      state.current.vx = 0;
      state.current.vy = 0;
    }
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (stageRef.current) io.observe(stageRef.current);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const s = state.current;
      if (!s.dragging) {
        s.x += s.vx;
        s.y += s.vy;
        // Ease any flick back toward a gentle drift.
        if (!reduced) {
          s.vx += (Math.sign(s.vx || -1) * 0.35 - s.vx) * 0.02;
          s.vy += (Math.sign(s.vy || -1) * 0.15 - s.vy) * 0.02;
        }
      }
      const { W, H, cw, ch } = s;
      const gw = grid.cols * cw;
      const gh = grid.rows * ch;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.max(W, H) * 0.4;
      // Every few seconds, enlarge one of the photos near the centre (never the same one twice running).
      const f = feature.current;
      const now = performance.now();
      const pickNext = !reduced && now - f.since > FEATURE_MS;
      let best = -1;
      let bestD = Infinity;
      tileRefs.current.forEach((el, k) => {
        if (!el) return;
        const c = k % grid.cols;
        const r = Math.floor(k / grid.cols);
        // Wrapped grid position of the tile centre.
        const tx = ((((c * cw + s.x) % gw) + gw) % gw) - cw + cw / 2;
        const ty = ((((r * ch + s.y) % gh) + gh) % gh) - ch + ch / 2;
        const dx = tx - cx;
        const dy = ty - cy;
        const dist = Math.hypot(dx, dy);
        // Spherical projection: distance becomes an angle on a globe facing us. Position follows
        // sin(θ) and size follows cos(θ), so tiles shrink and bunch toward the rim but never overlap.
        const theta = Math.min(dist / R, 1.5);
        const proj = dist ? (R * Math.sin(theta) * ZOOM) / dist : ZOOM;
        if (pickNext && k !== f.tile && dist < bestD && dist > cw * 0.15) {
          best = k;
          bestD = dist;
        }
        // Ease the featured tile up and the rest back down.
        const target = k === f.tile ? FEATURE_BOOST : 1;
        const b = (f.boost[k] ??= 1);
        f.boost[k] = b + (target - b) * 0.08;
        const size = TIER_SCALE[tierOf(c, r)];
        const scale = Math.max(0.04, Math.cos(theta) * ZOOM) * size * f.boost[k];
        const x = cx + dx * proj - cw / 2;
        const y = cy + dy * proj - ch / 2;
        el.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
        el.style.opacity = String(Math.max(0, Math.min(1, (1.5 - theta) * 2.2)));
        el.style.zIndex = String(k === f.tile ? 150 : Math.round(100 - theta * 50));
        el.toggleAttribute("data-featured", k === f.tile);
      });
      if (pickNext && best >= 0) {
        f.tile = best;
        f.since = now;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [grid]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-item]");
    stageRef.current?.setPointerCapture(e.pointerId);
    state.current.dragging = true;
    state.current.vx = state.current.vy = 0;
    drag.current = { sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lt: e.timeStamp, moved: false, tile: tile ? Number(tile.dataset.item) : null };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const s = state.current;
    const mx = e.clientX - d.lx;
    const my = e.clientY - d.ly;
    const dt = Math.max(e.timeStamp - d.lt, 1);
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true;
    s.x += mx;
    s.y += my;
    s.vx = s.vx * 0.4 + (mx / dt) * 16 * 0.6;
    s.vy = s.vy * 0.4 + (my / dt) * 16 * 0.6;
    d.lx = e.clientX;
    d.ly = e.clientY;
    d.lt = e.timeStamp;
  }

  function onPointerUp() {
    const d = drag.current;
    state.current.dragging = false;
    drag.current = null;
    if (d && !d.moved && d.tile !== null) {
      state.current.vx = state.current.vy = 0;
      onOpen(d.tile);
    }
  }

  const count = grid.cols * grid.rows;
  return (
    <div
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="globe-in relative isolate h-[68svh] max-h-[760px] min-h-[420px] cursor-grab touch-pan-y select-none overflow-hidden rounded-[28px] border border-foreground/10 bg-[#050505] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)] active:cursor-grabbing md:h-[78svh] md:touch-none"
    >
      {Array.from({ length: count }, (_, k) => {
        const c = k % grid.cols;
        const r = Math.floor(k / grid.cols);
        // Offset rows so the same photo never sits next to itself.
        const i = (c + r * 3) % items.length;
        const item = items[i];
        return (
          <button
            key={k}
            ref={(el) => {
              tileRefs.current[k] = el;
            }}
            type="button"
            data-item={i}
            tabIndex={-1}
            aria-hidden
            className="group/tile absolute left-0 top-0 flex items-center justify-center p-1.5 will-change-transform md:p-2"
            style={{ width: grid.cw, height: grid.ch, opacity: 0 }}
          >
            <span
              className="relative block overflow-hidden rounded-[14px] bg-surface shadow-[0_10px_24px_rgb(0_0_0/0.6)] ring-1 ring-transparent transition-[box-shadow,--tw-ring-color] duration-700 group-data-[featured]/tile:shadow-[0_20px_50px_rgb(0_0_0/0.8),0_0_40px_rgb(255_255_255/0.22)] group-data-[featured]/tile:ring-foreground/60 md:rounded-[18px]"
              style={TIER_FRAME[tierOf(c, r)]}
            >
              <Image
                src={item.src}
                alt=""
                fill
                draggable={false}
                sizes="220px"
                placeholder="blur"
                blurDataURL={item.blur}
                className="pointer-events-none object-cover"
              />
            </span>
          </button>
        );
      })}

      {/* Warm key light behind the centre */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_45%_at_50%_50%,rgb(255_255_255/0.14),transparent_70%)]" />

      {/* Darken the top and bottom bands so the HUD stays legible */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[202] bg-[linear-gradient(180deg,rgb(5_5_5/0.75),transparent_18%,transparent_82%,rgb(5_5_5/0.75))]" />

      {/* Lens: black vignette rim + glass highlight */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[200] bg-[radial-gradient(ellipse_75%_78%_at_50%_50%,transparent_55%,rgb(5_5_5/0.7)_80%,#050505_100%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[201] bg-[radial-gradient(ellipse_40%_30%_at_35%_20%,rgb(255_255_255/0.07),transparent_70%)]" />

      {/* Viewfinder HUD, as in the home hero */}
      <div aria-hidden className="pointer-events-none absolute inset-4 z-[210] font-mono text-[10px] uppercase tracking-[0.25em] text-foreground [text-shadow:0_1px_8px_rgb(0_0_0),0_0_2px_rgb(0_0_0)] md:inset-6 md:text-[11px]">
        {[
          "left-0 top-0 border-l border-t",
          "right-0 top-0 border-r border-t",
          "bottom-0 left-0 border-b border-l",
          "bottom-0 right-0 border-b border-r",
        ].map((pos) => (
          <span key={pos} className={cn("absolute size-6 border-foreground/50 md:size-9", pos)} />
        ))}
        <span className="absolute left-8 top-1 flex items-center gap-2 md:left-12 md:top-2.5">
          <span className="size-2 animate-blink rounded-full bg-crimson" />
          Rec · {label}
        </span>
        <span className="absolute right-8 top-1 md:right-12 md:top-2.5">
          {pad(items.length)} stills
        </span>
        <span className="absolute bottom-1 left-8 hidden sm:block md:bottom-2.5 md:left-12">Drag to explore · click to open</span>
        <span className="absolute bottom-1 right-8 text-accent md:bottom-2.5 md:right-12">ISO 400 · f/1.8</span>
        {/* Focus crosshair */}
        <span className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 opacity-60">
          <span className="absolute left-1/2 top-0 h-full w-px bg-foreground/60" />
          <span className="absolute left-0 top-1/2 h-px w-full bg-foreground/60" />
        </span>
      </div>

      {/* Keyboard / screen-reader access to every still */}
      <ul className="sr-only">
        {items.map((m, i) => (
          <li key={m.src}>
            <button type="button" onClick={() => onOpen(i)}>
              Open {m.alt}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
