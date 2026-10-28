import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/Section";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
};

/** Hero for inner pages (Theatre, Film…). */
export function PageHero({ eyebrow, title, intro }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden pb-8 pt-32 md:pb-12 md:pt-40">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgb(193_39_45/0.22),transparent_70%)]"
      />
      <Container>
        <SectionLabel label={eyebrow} className="intro-fade [--delay:0.1s]" />
        <h1 className="intro-logo mt-5 font-display text-[clamp(2.75rem,8vw,6.5rem)] font-bold uppercase leading-[0.9] tracking-tight">
          {title}
        </h1>
        <p className="intro-fade mt-5 max-w-xl font-serif text-[clamp(1.25rem,2.2vw,1.75rem)] leading-snug text-foreground/85 [--delay:0.9s]">
          {intro}
        </p>
      </Container>
    </section>
  );
}
