import { siteConfig } from "@/config/site";
import { Accent, Section, SectionLabel } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/effects/Reveal";

export function Contact() {
  const { email, phoneHref } = siteConfig.contact;

  return (
    <Section id="contact" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-[radial-gradient(ellipse_60%_80%_at_50%_100%,rgb(255_255_255/0.12),transparent_70%)]"
      />

      <Reveal>
        <SectionLabel index="04" label="Contact" />
      </Reveal>
      <Reveal delay={100}>
        <h2 className="mt-8 font-display text-[clamp(2.6rem,9vw,8.5rem)] font-extrabold uppercase leading-[0.88] tracking-tight">
          Let&apos;s make it
          <br />
          <Accent className="text-[1.08em]">unforgettable.</Accent>
        </h2>
      </Reveal>
      <Reveal delay={200}>
        <p className="mt-8 max-w-xl leading-relaxed text-muted md:text-lg">
          Projects, collaborations, audition enquiries or just a question — the stage is yours.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={`mailto:${email}`}>Start a project</ButtonLink>
          <ButtonLink href={phoneHref} variant="outline">
            Call us
          </ButtonLink>
        </div>
      </Reveal>
    </Section>
  );
}
