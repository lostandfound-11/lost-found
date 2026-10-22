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
    <section className="relative isolate overflow-hidden pb-16 pt-36 md:pb-24 md:pt-48">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgb(193_39_45/0.22),transparent_70%)]"
      />
      <Container>
        <SectionLabel label={eyebrow} className="intro-fade [--delay:0.1s]" />
        <h1 className="intro-logo mt-6 font-display text-[clamp(3.5rem,15vw,13rem)] font-extrabold uppercase leading-[0.82] tracking-tighter">
          {title}
        </h1>
        <p className="intro-fade mt-8 max-w-2xl font-serif text-[clamp(1.5rem,3.2vw,2.5rem)] leading-tight [--delay:0.9s]">
          {intro}
        </p>
      </Container>
    </section>
  );
}
