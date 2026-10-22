import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Spotlight } from "@/components/effects/Spotlight";
import { Timecode } from "@/components/effects/Timecode";
import { HeroIntro, TakeCounter } from "@/components/hero/HeroIntro";

const corner = "absolute size-5 border-foreground/40 md:size-8";

export function Hero() {
  return (
    <Spotlight className="isolate flex min-h-svh flex-col overflow-hidden">
      {/* Stage lighting: curtain-red wash from above + vignette */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgb(193_39_45/0.22),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgb(0_0_0/0.7)_100%)]"
      />

      {/* Camera viewfinder HUD */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-4 top-20 bottom-4 z-10 text-[10px] font-medium uppercase tracking-[0.25em] text-foreground/60 sm:inset-x-8 md:top-24 md:bottom-8 md:text-xs lg:inset-x-12"
      >
        <span className={`${corner} left-0 top-0 border-l border-t`} />
        <span className={`${corner} right-0 top-0 border-r border-t`} />
        <span className={`${corner} bottom-0 left-0 border-b border-l`} />
        <span className={`${corner} bottom-0 right-0 border-b border-r`} />

        <span className="intro-fade absolute left-7 top-1.5 flex items-center gap-2 md:left-12 md:top-3">
          <span className="size-2 animate-blink rounded-full bg-crimson" />
          Rec
        </span>
        <span className="intro-fade absolute right-7 top-1.5 hidden sm:block md:right-12 md:top-3">
          Scene 01 / Take <TakeCounter />
        </span>
        <span className="intro-fade absolute bottom-1.5 left-7 hidden md:bottom-3 md:left-12 md:block">
          {siteConfig.contact.location}
        </span>
        <Timecode className="intro-fade absolute bottom-1.5 right-7 md:bottom-3 md:right-12" />
      </div>

      <Container className="relative z-10 flex flex-1 flex-col items-center justify-center pb-28 pt-28 text-center md:pt-32">
        <h1 className="sr-only">{siteConfig.name}</h1>
        <HeroIntro />
      </Container>

      <a
        href="#work"
        className="intro-fade absolute bottom-10 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-muted transition-colors hover:text-foreground md:bottom-14"
        style={{ "--delay": "2.1s" } as React.CSSProperties}
      >
        Scroll
        <span className="relative block h-10 w-px overflow-hidden bg-foreground/15">
          <span className="absolute inset-0 animate-scroll-cue bg-accent" />
        </span>
      </a>
    </Spotlight>
  );
}
