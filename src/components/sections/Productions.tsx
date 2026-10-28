"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteConfig, type Production } from "@/config/site";
import { Accent, Section, SectionHeading } from "@/components/ui/Section";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/effects/Reveal";
import { cn } from "@/lib/utils";
import { theatreMedia } from "@/config/theatre-media";
import { filmMedia } from "@/config/film-media";

type Photo = { src: string; blur: string };

const short = (slug: string) => filmMedia.shortFilms.find((m) => m.slug === slug)!;

/** The three prints fanned out of each folder: left, centre (hero), right. */
const prints: Record<Production["slug"], [Photo, Photo, Photo]> = {
  theatre: [theatreMedia.glimpses[6], theatreMedia.glimpses[13], theatreMedia.glimpses[2]],
  film: [short("short-a-girl-exists"), short("short-still-rolling"), short("short-ashes")],
};

// Print slots, plus where each print sits with the folder closed (tucked down inside it) and
// open (lifted and fanned out).
const fan = ["left-[8%] top-[14%] w-[33%]", "left-[30%] top-[1%] z-10 w-[40%]", "right-[8%] top-[16%] w-[33%]"];
const pose = {
  // Sunk fully below the glass's top edge, so only a blur shows through the front.
  closed: [
    { translate: "14% 96%", rotate: "-3deg", scale: "0.92" },
    { translate: "0 92%", rotate: "0deg", scale: "0.92" },
    { translate: "-14% 98%", rotate: "3deg", scale: "0.92" },
  ],
  // Lifted high and fanned wide.
  open: [
    { translate: "-16% -12%", rotate: "-24deg", scale: "1" },
    { translate: "0 -14%", rotate: "0deg", scale: "1" },
    { translate: "16% -10%", rotate: "22deg", scale: "1" },
  ],
};

/** One open/close cycle of the folder. */
const CYCLE_MS = 5600;
const ease = "cubic-bezier(0.65,0,0.25,1)";

// Folder-front silhouette, cut with a CSS mask so the whole front is one piece of glass:
// a wide tab on the left that steps down to the body through a smooth S-curve.
const TAB = 0.5; // tab width, as a fraction of the folder
const STEP = 28; // px the body sits below the tab
const CURVE = 64; // px width of the S-curve
const RADIUS = 22; // px corner radius
const solid = "linear-gradient(#000,#000)";
const curve = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${CURVE}' height='${STEP}'%3E%3Cpath d='M0 0C${CURVE / 2} 0 ${CURVE / 2} ${STEP} ${CURVE} ${STEP}H0Z'/%3E%3C/svg%3E")`;
const mask = {
  image: [
    curve,
    solid,
    solid,
    solid,
    `radial-gradient(circle at 0 100%,#000 ${RADIUS}px,transparent ${RADIUS + 0.5}px)`,
  ].join(","),
  // Layer order: curve, tab, body below the top corner, body's top strip, body's rounded top-right corner.
  // Percent positions resolve against (container − layer), so the tab width is offset to meet the curve exactly.
  size: [
    `${CURVE}px ${STEP}px`,
    `calc(${TAB * 100}% - ${TAB * CURVE}px) 100%`,
    `100% calc(100% - ${STEP + RADIUS}px)`,
    `calc(100% - ${RADIUS}px) ${RADIUS}px`,
    `${RADIUS}px ${RADIUS}px`,
  ].join(","),
  position: [`${TAB * 100}% 0`, "0 0", "0 100%", `0 ${STEP}px`, `100% ${STEP}px`].join(","),
};
const folderFront: React.CSSProperties = {
  maskImage: mask.image,
  maskSize: mask.size,
  maskPosition: mask.position,
  maskRepeat: "no-repeat",
  WebkitMaskImage: mask.image,
  WebkitMaskSize: mask.size,
  WebkitMaskPosition: mask.position,
  WebkitMaskRepeat: "no-repeat",
};

function ProductionCard({ production, index }: { production: Production; index: number }) {
  const count = `${String(index + 1).padStart(2, "0")} / ${String(siteConfig.productions.length).padStart(2, "0")}`;
  const ref = useRef<HTMLAnchorElement>(null);
  const [auto, setAuto] = useState(false);
  const [hovered, setHovered] = useState(false);
  const open = auto || hovered;
  // Tilt towards the centre of the page: left folder turns right, right folder turns left.
  const side = index % 2 === 0 ? 1 : -1;

  // Open and close on a loop while on screen; the second folder runs half a cycle behind.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    let tick: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        window.clearInterval(tick);
        if (!entry.isIntersecting) return setAuto(false);
        timer = window.setTimeout(
          () => {
            setAuto(true);
            tick = window.setInterval(() => setAuto((a) => !a), CYCLE_MS / 2);
          },
          600 + index * (CYCLE_MS / 4),
        );
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      window.clearInterval(tick);
    };
  }, [index]);

  return (
    <Link
      ref={ref}
      href={production.href}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="group mx-auto block w-full max-w-[440px] text-center [perspective:1200px]"
    >
      {/* The whole folder turns slightly in 3D as it opens */}
      <div
        className="relative aspect-[20/19] transition-transform duration-[1300ms]"
        style={{
          transitionTimingFunction: ease,
          transform: open ? `rotateX(18deg) rotateY(${side * -24}deg) rotateZ(${side * 2}deg)` : "none",
        }}
      >
        <div className={cn("absolute inset-0", open && "folder-sway")} style={{ animationDelay: `${index * -2}s` }}>
          {/* Each piece fades on its own (`.reveal-fade`): a fading ancestor would switch off the glass blur. */}
          {/* Clipped at the folder's bottom edge, so tucked-in prints never show beneath it */}
          <div className="reveal-fade absolute inset-0" style={{ clipPath: "inset(-100% -60% 5% -60%)" }}>
            {/* Folder back: hidden behind the front while closed, rises into view as the folder opens */}
            <div
              aria-hidden
              className="absolute inset-x-[6%] bottom-[50%] rounded-[22px] border border-foreground/10 bg-[#1b1b1b] shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] transition-[top,opacity] duration-[1100ms]"
              style={{ top: open ? "7%" : "48%", opacity: open ? 1 : 0, transitionTimingFunction: ease }}
            />

            {/* Prints */}
            {prints[production.slug].map((photo, i) => (
              <div
                key={photo.src}
                aria-hidden
                className={cn(
                  "absolute origin-bottom rounded-[12px] bg-[#f2f2f2] p-[5px] shadow-[0_18px_36px_-12px_rgb(0_0_0/0.8)] transition-[translate,rotate,scale] duration-[1100ms]",
                  fan[i],
                )}
                style={{
                  ...pose[open ? "open" : "closed"][i],
                  transitionTimingFunction: ease,
                  // Out of the folder one after another; back in together.
                  transitionDelay: open ? `${120 + i * 90}ms` : "0ms",
                }}
              >
                <div
                  className={cn("relative overflow-hidden rounded-[8px]", i === 1 ? "aspect-[2/3]" : "aspect-[4/5]")}
                >
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 170px, 38vw"
                    placeholder="blur"
                    blurDataURL={photo.blur}
                    className="object-cover"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Folder front: one frosted-glass piece, so the prints blur through it */}
          {/* The front swings open forward on its bottom edge */}
          <div
            aria-hidden
            className="reveal-fade absolute inset-x-[3%] bottom-0 top-[56%] origin-bottom rounded-[22px] shadow-[0_30px_50px_-20px_rgb(0_0_0/0.85)] transition-transform duration-[1100ms]"
            style={{ transitionTimingFunction: ease, transform: open ? "perspective(900px) rotateX(-16deg)" : "none" }}
          />
          <div
            className="reveal-fade absolute inset-x-0 bottom-0 top-[47%] z-20 origin-bottom overflow-hidden rounded-[22px] bg-[rgb(255_255_255/0.07)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22)] backdrop-blur-2xl backdrop-saturate-150 transition-transform duration-[1100ms]"
            style={{
              ...folderFront,
              transitionTimingFunction: ease,
              transform: open ? "perspective(900px) rotateX(-16deg)" : "none",
            }}
          >
            {/* A band of light sweeps across the glass each time it opens */}
            {open && (
              <span
                aria-hidden
                className="glass-sweep absolute inset-y-0 -left-1/2 w-1/2 bg-[linear-gradient(100deg,transparent,rgb(255_255_255/0.22),transparent)]"
              />
            )}
            {/* Gloss: soft light pooling toward the bottom + a diagonal sheen */}
            <span
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(180deg,transparent_25%,rgb(255_255_255/0.16))]"
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.16),transparent_40%)]"
            />
            <span
              className="absolute left-5 flex items-center font-mono text-[10px] uppercase tracking-[0.22em] text-foreground/75"
              style={{ height: STEP }}
            >
              *{production.title}.
            </span>
            <span className="absolute bottom-4 left-5 font-mono text-[10px] tracking-[0.25em] text-foreground/50">
              {count}
            </span>
            <span className="absolute bottom-3.5 right-3.5 flex size-12 items-center justify-center rounded-full bg-accent text-background ring-4 ring-foreground/15 transition-transform duration-500 group-hover:rotate-45 md:size-14">
              <Arrow className="size-5" />
            </span>
          </div>
        </div>
      </div>

      <div className="reveal-fade">
        <h3 className="mt-8 font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold uppercase leading-none tracking-tight">
          {production.title}
        </h3>
        <span className="mt-4 inline-block rounded-full border border-foreground/10 bg-foreground/[0.06] px-4 py-1.5 text-xs tracking-[0.12em] text-muted">
          {production.label}
        </span>
        <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-muted">{production.description}</p>
      </div>
    </Link>
  );
}

export function Productions() {
  return (
    <Section id="work">
      <Reveal>
        <SectionHeading
          index="01"
          eyebrow="What we make"
          title={
            <>
              Stories for the stage <Accent>&amp;</Accent> the screen
            </>
          }
        />
      </Reveal>
      <div className="grid gap-20 md:grid-cols-2 md:gap-8">
        {siteConfig.productions.map((p, i) => (
          <Reveal key={p.slug} delay={i * 150} fade={false}>
            <ProductionCard production={p} index={i} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
