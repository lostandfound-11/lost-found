import { siteConfig } from "@/config/site";
import { Accent, Section, SectionLabel } from "@/components/ui/Section";
import { Reveal } from "@/components/effects/Reveal";
import { CountUp } from "@/components/effects/CountUp";

export function About() {
  return (
    <Section id="about" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-1/3 -z-10 size-[520px] rounded-full bg-crimson/15 blur-[120px]"
      />
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <SectionLabel index="02" label="About us" />
        </Reveal>

        <div className="lg:col-span-8">
          <Reveal>
            <h2 className="font-display text-[clamp(1.6rem,3.6vw,3.25rem)] font-semibold leading-[1.15] tracking-tight text-balance">
              We&apos;re a creative collective from Ahmedabad, crafting theatre, film and animated worlds that stay
              with you — because every unforgettable story deserves to be <Accent>found.</Accent>
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <p className="mt-8 max-w-xl leading-relaxed text-muted md:text-lg">{siteConfig.description}</p>
          </Reveal>

          <Reveal delay={250}>
            <dl className="mt-14 grid grid-cols-3 border-t border-foreground/10">
              {siteConfig.stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={i > 0 ? "border-l border-foreground/10 pl-3 pt-8 sm:pl-8" : "pr-3 pt-8"}
                >
                  <dd className="font-display text-[clamp(2.25rem,7vw,5rem)] font-bold leading-none tracking-tight text-accent">
                    <CountUp value={stat.value} />
                  </dd>
                  <dt className="mt-3 text-[10px] uppercase tracking-[0.1em] text-muted sm:text-xs sm:tracking-[0.2em]">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
