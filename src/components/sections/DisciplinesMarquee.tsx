import { siteConfig } from "@/config/site";
import { Marquee } from "@/components/effects/Marquee";

export function DisciplinesMarquee() {
  return (
    <section aria-label={siteConfig.disciplines.join(", ")} className="border-y border-foreground/10 py-8 md:py-12">
      <Marquee words={siteConfig.disciplines} />
    </section>
  );
}
