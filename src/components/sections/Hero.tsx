import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { HeroQuote } from "@/components/hero/HeroQuote";

export function Hero() {
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden">
      {/* Stage lighting: curtain-red wash from above + vignette */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgb(193_39_45/0.22),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgb(0_0_0/0.7)_100%)]"
      />
      {/* Touch screens get no cursor spotlight, so give the quote a fixed glow instead */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 hidden bg-[radial-gradient(650px_circle_at_50%_42%,rgb(255_255_255/0.13),transparent_60%)] [@media(hover:none)]:block"
      />

      <Container className="relative z-10 flex flex-1 flex-col items-center justify-center pb-28 pt-28 text-center md:pt-32">
        <h1 className="sr-only">{siteConfig.name}</h1>
        <HeroQuote />
      </Container>

      <a
        href="#work"
        aria-label="Scroll down"
        className="intro-fade absolute bottom-8 left-1/2 z-10 -translate-x-1/2 p-3 text-foreground/70 transition-colors hover:text-accent md:bottom-12"
        style={{ "--delay": "2.6s" } as React.CSSProperties}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden className="size-6 animate-nudge md:size-7">
          <path d="M12 4v15M6 13l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  );
}
