import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { StatsSlate } from "@/components/sections/StatsSlate";
import { Accent, Section, SectionHeading, SectionLabel } from "@/components/ui/Section";
import { Reveal } from "@/components/effects/Reveal";
import { VideoGallery } from "@/components/gallery/VideoGallery";
import { ScreeningRoom } from "@/components/gallery/ScreeningRoom";
import { CaseShelf } from "@/components/gallery/CaseShelf";
import { PhotoTable } from "@/components/gallery/PhotoTable";
import { TvWall } from "@/components/gallery/TvWall";
import { filmAds, filmDocs, filmPhotography, filmPosters, filmShorts, filmStats } from "@/config/film";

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
          <VideoGallery items={filmAds} label="Ad films" variant="reel" columns={3} />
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

      <Section>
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
        <Reveal delay={100} className="pt-10">
          <TvWall items={filmDocs} label="Documentation" />
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <SectionLabel index="06" label="Photography" />
        </Reveal>
        <Reveal delay={100} className="mt-8">
          <PhotoTable groups={filmPhotography}>
            <h2 className="font-display text-[clamp(2.25rem,7vw,6.5rem)] font-extrabold uppercase leading-[0.88] tracking-tight text-foreground/90">
              Stills that
              <br />
              <Accent>speak</Accent>
            </h2>
          </PhotoTable>
        </Reveal>
      </Section>
    </>
  );
}
