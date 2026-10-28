import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { StatsSlate } from "@/components/sections/StatsSlate";
import { Accent, Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/effects/Reveal";
import { LiftDeck } from "@/components/gallery/LiftDeck";
import { ScreeningRoom } from "@/components/gallery/ScreeningRoom";
import { CaseShelf } from "@/components/gallery/CaseShelf";
import { PhotoGlobe } from "@/components/gallery/PhotoGlobe";
import { DocJournal } from "@/components/gallery/DocJournal";
import { filmAds, filmDocNotes, filmDocs, filmPhotography, filmPosters, filmShorts, filmStats } from "@/config/film";

export const metadata: Metadata = {
  title: "Film Productions",
  description:
    "Ad films, short films, documentaries, poster design and photography by Lost & Found Productions, Ahmedabad.",
};

export default function FilmPage() {
  return (
    <>
      <PageHero
        eyebrow="Film Productions"
        title="Film"
        intro={
          <>
            Cinema is where stories become <Accent>timeless.</Accent>
          </>
        }
      />

      <Section className="pt-0 md:pt-4">
        <Reveal>
          <SectionHeading
            index="01"
            eyebrow="Career highlights"
            title={
              <>
                The reel <Accent>so far</Accent>
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <StatsSlate stats={filmStats} />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow="Ad films"
            title={
              <>
                Brands, in <Accent>motion</Accent>
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <LiftDeck items={filmAds} label="Ad films" />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Short films"
            title={
              <>
                The screening <Accent>room</Accent>
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <ScreeningRoom items={filmShorts} />
        </Reveal>
      </Section>

      <Section className="overflow-hidden">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Poster designs"
            title={
              <>
                The <Accent>archive</Accent>
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <CaseShelf items={filmPosters} label="Poster designs" />
        </Reveal>
      </Section>

      <Section className="overflow-hidden">
        <Reveal>
          <SectionHeading
            index="05"
            eyebrow="Documentation"
            title={
              <>
                Real stories, <Accent>documented</Accent>
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <DocJournal items={filmDocs} label="Documentation" notes={filmDocNotes} />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionHeading
            index="06"
            eyebrow="Photography"
            title={
              <>
                Stills that <Accent>speak</Accent>
              </>
            }
          />
        </Reveal>
        <Reveal delay={100}>
          <PhotoGlobe groups={filmPhotography} />
        </Reveal>
      </Section>
    </>
  );
}
