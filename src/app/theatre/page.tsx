import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Accent, Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/effects/Reveal";
import { StripGallery } from "@/components/gallery/StripGallery";
import { FilmStripGallery } from "@/components/gallery/FilmStripGallery";
import { ScatterGallery } from "@/components/gallery/ScatterGallery";
import { VideoGallery } from "@/components/gallery/VideoGallery";
import {
  theatreGlimpses,
  theatreProductions,
  theatreTrailers,
  theatreVoices,
  theatreWorkshops,
} from "@/config/theatre";

export const metadata: Metadata = {
  title: "Theatre Productions",
  description: "Original plays, workshops and live performances by Lost & Found Productions, Ahmedabad.",
};

export default function TheatrePage() {
  return (
    <>
      <PageHero
        eyebrow="Theatre Productions"
        title="Theatre"
        intro={
          <>
            Stories come alive through performance. Every stage is a <Accent>new world.</Accent>
          </>
        }
      />

      <Section className="pt-8 md:pt-12">
        <Reveal>
          <SectionHeading
            index="01"
            eyebrow="Productions"
            title={
              <>
                Now <Accent>playing</Accent>
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <StripGallery items={theatreProductions} label="Theatre productions" fit="poster" />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow="Workshops & Trailers"
            title={
              <>
                From the <Accent>rehearsal</Accent> room
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <VideoGallery items={theatreTrailers} label="Workshops & trailers" />
        </Reveal>
        <Reveal delay={150} className="mt-12 md:mt-16">
          <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.3em] text-muted">Workshop stills</p>
          <FilmStripGallery items={theatreWorkshops} label="Workshop stills" />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Reviews & Glimpses"
            title={
              <>
                Heard in the <Accent>audience</Accent>
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <VideoGallery items={theatreVoices} label="Audience reviews" variant="reel" />
        </Reveal>
      </Section>

      <Section className="overflow-hidden pt-0 md:pt-0">
        <ScatterGallery items={theatreGlimpses} label="Reviews & glimpses">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent">Glimpses</p>
          <h2 className="mt-4 font-display text-[clamp(2.25rem,4.5vw,4.5rem)] font-extrabold uppercase leading-[0.9] tracking-tight">
            Moments <Accent>found</Accent> on stage
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-muted md:text-base">
            Reviews, rehearsals and the moments in between. Tap any photo to see it up close.
          </p>
        </ScatterGallery>
      </Section>
    </>
  );
}
