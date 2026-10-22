"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Instrument_Serif, Noto_Serif_Devanagari, Noto_Serif_Gujarati, Noto_Serif_JP } from "next/font/google";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/ui/Logo";
import { Accent } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

// Script-specific fonts are only downloaded by the browser when a greeting actually uses them.
const latin = Instrument_Serif({ subsets: ["latin", "latin-ext"], weight: "400", style: "italic" });
const gujarati = Noto_Serif_Gujarati({ subsets: ["gujarati"], weight: "400", preload: false });
const devanagari = Noto_Serif_Devanagari({ subsets: ["devanagari"], weight: "400", preload: false });
const japanese = Noto_Serif_JP({ subsets: ["latin"], weight: "400", preload: false });

type Greeting = {
  text: string;
  lang: string;
  label: string;
  font: string;
  /** Non-Latin scripts look larger per em; scale them down to match visually. */
  scale?: number;
};

const greetings: Greeting[] = [
  { text: "Hello", lang: "en", label: "English", font: latin.className },
  { text: "કેમ છો", lang: "gu", label: "Gujarati", font: gujarati.className, scale: 0.72 },
  { text: "नमस्ते", lang: "hi", label: "Hindi", font: devanagari.className, scale: 0.72 },
  { text: "Hola", lang: "es", label: "Spanish", font: latin.className },
  { text: "Bonjour", lang: "fr", label: "French", font: latin.className },
  { text: "こんにちは", lang: "ja", label: "Japanese", font: japanese.className, scale: 0.6 },
];

/** How long each greeting is on screen. */
const GREETING_MS = 1200;

// Tiny shared store: which "take" we're on. Greetings are takes 0…n-1, the logo is take n.
// Module-level, so returning to the home page later skips straight to the logo.
let take = 0;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const setTake = (next: number) => {
  take = next;
  listeners.forEach((fn) => fn());
};
const useTake = () =>
  useSyncExternalStore(
    subscribe,
    () => take,
    () => 0,
  );

/**
 * Hero intro: "hello" in a few languages (iPhone-style), then the Lost & Found logo
 * reveals and stays, followed by the tagline.
 */
export function HeroIntro() {
  const current = useTake();
  const done = current >= greetings.length;
  const g = greetings[Math.min(current, greetings.length - 1)];

  useEffect(() => {
    if (take >= greetings.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTake(greetings.length);
      return;
    }
    const id = window.setInterval(() => {
      setTake(take + 1);
      if (take >= greetings.length) window.clearInterval(id);
    }, GREETING_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      {/* Stage sized to the logo so nothing below shifts when the logo takes over */}
      <div className="relative flex aspect-[3114/1328] min-h-0 w-[min(84vw,920px,calc((100svh-35rem)*2.34))] min-w-[min(84vw,440px)] items-center justify-center">
        {done ? (
          <Logo
            alt=""
            preload
            sizes="(min-width: 1100px) 920px, 84vw"
            className="intro-logo w-full drop-shadow-[0_0_60px_rgb(244_183_64/0.15)]"
          />
        ) : (
          <span
            aria-hidden
            key={current}
            lang={g.lang}
            className={cn(
              "greet-word whitespace-nowrap pb-[0.08em] text-[clamp(5.5rem,min(24vw,24svh),15rem)] leading-none drop-shadow-[0_0_50px_rgb(244_183_64/0.18)]",
              g.font,
            )}
            style={{ fontSize: g.scale ? `calc(${g.scale} * clamp(5.5rem, min(24vw, 24svh), 15rem))` : undefined, animationDuration: `${GREETING_MS}ms` }}
          >
            {g.text}
          </span>
        )}
      </div>

      {/* Language label during greetings; fades away for the logo */}
      <p
        aria-hidden
        className={cn(
          "mt-4 flex h-4 items-center gap-3 text-[10px] font-medium uppercase tracking-[0.35em] text-muted transition-opacity duration-500 md:text-xs",
          done && "opacity-0",
        )}
      >
        <span className="text-accent">{String(Math.min(current, greetings.length - 1) + 1).padStart(2, "0")}</span>
        <span className="h-px w-8 bg-foreground/25" />
        {g.label}
      </p>

      <div
        className={cn(
          "intro-pending transition-all duration-1000 ease-[cubic-bezier(0.2,0.7,0.2,1)]",
          done ? "translate-y-0 opacity-100 delay-[1200ms]" : "translate-y-4 opacity-0",
        )}
      >
        <p className="mt-8 text-[11px] font-medium uppercase tracking-[0.4em] text-muted md:text-xs">
          {siteConfig.disciplines.join(" · ")}
        </p>
        <p className="mx-auto mt-5 max-w-[24ch] font-serif text-[clamp(1.6rem,4.2vw,3rem)] leading-[1.1] text-balance">
          Lost in every language. <Accent>Found</Accent> in every story.
        </p>
      </div>
    </>
  );
}

/** "Take NN" in the viewfinder — counts up with every greeting. */
export function TakeCounter() {
  const current = useTake();
  return <span className="tabular-nums">{String(current + 1).padStart(2, "0")}</span>;
}
