import Image from "next/image";
import Link from "next/link";
import { siteConfig, type Production } from "@/config/site";
import { Accent, Section, SectionHeading } from "@/components/ui/Section";
import { Arrow } from "@/components/ui/Arrow";
import { Reveal } from "@/components/effects/Reveal";
import { cn } from "@/lib/utils";
import { theatreMedia } from "@/config/theatre-media";
import { filmMedia } from "@/config/film-media";

type Photo = { src: string; blur: string };

// Per-production folder styling: folder colours (back / front gradient) and the two prints inside.
type FolderStyle = {
  back: string;
  frontTop: string;
  frontBottom: string;
  /** Front print — the hero shot. */
  photo: Photo;
  /** Print tucked behind it. */
  backPhoto: Photo;
  caption: string;
  backCaption: string;
  tilt: 1 | -1;
};

const glimpse = (n: number) => theatreMedia.glimpses[n - 1];
const short = (slug: string) => filmMedia.shortFilms.find((m) => m.slug === slug)!;

const folders: Record<Production["slug"], FolderStyle> = {
  theatre: {
    back: "#4d0e14",
    frontTop: "#a3222b",
    frontBottom: "#5c1017",
    photo: glimpse(14),
    backPhoto: glimpse(7),
    caption: "the stage",
    backCaption: "Act I",
    tilt: -1,
  },
  film: {
    back: "#5c3d0f",
    frontTop: "#b07a22",
    frontBottom: "#6b4712",
    photo: short("short-still-rolling"),
    backPhoto: short("short-a-girl-exists"),
    caption: "the screen",
    backCaption: "Take 03",
    tilt: 1,
  },
};

const motion = "transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]";

function ProductionCard({ production, index }: { production: Production; index: number }) {
  const f = folders[production.slug];
  const count = `${String(index + 1).padStart(2, "0")} / ${String(siteConfig.productions.length).padStart(2, "0")}`;

  return (
    <Link
      href={production.href}
      className="group relative isolate block pt-44 [perspective:1600px] md:pt-48 lg:pt-56"
      style={
        {
          "--back": f.back,
          "--front-top": f.frontTop,
          "--front-bottom": f.frontBottom,
          "--tilt": f.tilt,
        } as React.CSSProperties
      }
    >
      {/* ── Back panel: tab + body ── */}
      <div aria-hidden className="absolute left-0 top-0 flex h-11 w-[46%] min-w-40">
        <div className="flex flex-1 items-center rounded-tl-[20px] bg-(--back) pl-5 font-mono text-[10px] uppercase tracking-[0.25em] text-foreground/60 md:pl-6 md:text-[11px]">
          {count}
        </div>
        <svg viewBox="0 0 48 48" preserveAspectRatio="none" className="h-full w-12 shrink-0 text-(--back)">
          <path d="M0 0h6c9 0 13 5 17 13l9 20c4 9 9 15 16 15H0Z" fill="currentColor" />
        </svg>
      </div>
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 top-11 rounded-[20px] rounded-tl-none bg-(--back) shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.08)]"
      />

      {/* ── Second print tucked behind ── */}
      <div
        aria-hidden
        className={cn(
          "absolute right-[5%] top-7 w-[46%] rotate-[calc(var(--tilt)*6deg)] bg-[#e9e1d0] p-1.5 pb-6 shadow-[0_12px_30px_rgb(0_0_0/0.5)] group-hover:-translate-y-8 group-hover:translate-x-[calc(var(--tilt)*12px)] group-hover:rotate-[calc(var(--tilt)*10deg)] md:p-2 md:pb-8",
          motion,
        )}
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          <Image
            src={f.backPhoto.src}
            alt=""
            fill
            sizes="(min-width: 768px) 22vw, 46vw"
            placeholder="blur"
            blurDataURL={f.backPhoto.blur}
            className="object-cover brightness-90"
          />
        </div>
        <p className="absolute bottom-1 left-2.5 font-serif text-sm italic text-[#0a0908]/60 md:bottom-1.5">{f.backCaption}</p>
      </div>

      {/* ── Hero print ── */}
      <div
        aria-hidden
        className={cn(
          "absolute left-[6%] top-12 w-[70%] rotate-[calc(var(--tilt)*-3deg)] bg-[#f3ede1] p-2 pb-8 shadow-[0_16px_36px_rgb(0_0_0/0.55)] group-hover:-translate-y-14 group-hover:rotate-[calc(var(--tilt)*-6deg)] md:p-2.5 md:pb-10",
          motion,
        )}
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={f.photo.src}
            alt=""
            fill
            sizes="(min-width: 768px) 34vw, 70vw"
            placeholder="blur"
            blurDataURL={f.photo.blur}
            className="object-cover transition-transform duration-[1.2s] group-hover:scale-110"
          />
          {/* Print gloss */}
          <span className="absolute inset-0 bg-[linear-gradient(120deg,rgb(255_255_255/0.18),transparent_40%)]" />
        </div>
        <p className="absolute bottom-1.5 left-3 font-serif text-base italic text-[#0a0908]/70 md:bottom-2 md:text-lg">
          {f.caption}
        </p>
      </div>

      {/* ── Front flap — tips open on hover ── */}
      <div
        className={cn(
          "relative flex min-h-[300px] origin-bottom flex-col justify-between rounded-[20px] bg-[linear-gradient(180deg,var(--front-top),var(--front-bottom))] p-6 shadow-[0_-14px_30px_-8px_rgb(0_0_0/0.55),inset_0_1px_0_rgb(255_255_255/0.2)] group-hover:[transform:rotateX(-14deg)] md:min-h-[340px] md:p-9 lg:min-h-[380px]",
          motion,
        )}
      >
        {/* fold crease */}
        <span aria-hidden className="absolute inset-x-6 top-3.5 h-px bg-black/25 shadow-[0_1px_0_rgb(255_255_255/0.1)]" />

        <div className="flex items-start justify-between gap-4 pt-3">
          <span className="-rotate-2 rounded-[3px] bg-[#f3ede1] px-3 py-2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-[#0a0908] shadow-[0_2px_6px_rgb(0_0_0/0.3)] md:text-[11px]">
            <span className="block opacity-55">File {count}</span>
            <span className="block font-bold">{production.label}</span>
          </span>
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-foreground/40 transition-all duration-500 group-hover:rotate-45 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background md:size-14">
            <Arrow className="size-5" />
          </span>
        </div>

        <div className="mt-10">
          <h3 className="font-display text-[clamp(2.5rem,6.5vw,6rem)] font-extrabold uppercase leading-[0.85] tracking-tight [text-shadow:0_2px_0_rgb(0_0_0/0.18)]">
            {production.title}
          </h3>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-foreground/85 md:text-base">
            {production.description}
          </p>
          <span className="mt-6 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em]">
            <span className="h-px w-8 bg-foreground transition-all duration-500 group-hover:w-14" />
            Explore {production.title}
          </span>
        </div>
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
      <div className="grid gap-12 md:grid-cols-2 md:gap-6 lg:gap-8">
        {siteConfig.productions.map((p, i) => (
          <Reveal key={p.slug} delay={i * 150}>
            <ProductionCard production={p} index={i} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
