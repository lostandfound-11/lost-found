import type { Media } from "@/components/gallery/types";
import { theatreMedia } from "./theatre-media";
import { theatreVideos } from "./theatre-videos";

// Titles, alt text and captions for the theatre page. Image sizes/placeholders live in the
// generated `theatre-media.ts`; edit the words here.

type Generated = { src: string; width: number; height: number; blur: string; slug: string; title: string | null };

const toMedia = (m: Generated, extra: Partial<Media> & { alt: string }): Media => ({
  src: m.src,
  width: m.width,
  height: m.height,
  blur: m.blur,
  title: m.title ?? undefined,
  ...extra,
});

const productionDetails: Record<string, Pick<Media, "caption" | "credits">> = {
  "montu-master": {
    caption: "A Hindi monologue play",
    credits: ["Starring Anuj Purani", "Directed by Hem", "Written by Aaditya Trivedi"],
  },
  "death-insurance": {
    caption: "A Gujarati play · ડેથ ઇન્સ્યોરન્સ",
    credits: ["Written by Tushar Sharma", "Directed by Hem & Jaymin Solanki", "Creative direction by Pratik Solanki"],
  },
  "dream-happy-dreams": {
    caption: "A sci-fi musical",
    credits: ["By Manansh Desai"],
  },
};

export const theatreProductions: Media[] = theatreMedia.productions.map((m) =>
  toMedia(m, { alt: `${m.title} — theatre production poster`, ...productionDetails[m.slug] }),
);

export const theatreWorkshops: Media[] = theatreMedia.workshops.map((m, i) =>
  toMedia(m, { alt: `LJ Workshop still ${i + 1}`, title: "LJ Workshop" }),
);

// Tab labels for the workshop folders, in the same order as the stills.
export const theatreWorkshopTabs = ["day one.", "warm-ups", "scene work", "this. works"];

const toVideo = (key: keyof typeof theatreVideos, extra: Partial<Media> & { alt: string; title: string }): Media => {
  const v = theatreVideos[key];
  return { src: v.src, video: v.video, width: v.width, height: v.height, blur: v.blur, duration: v.duration, ...extra };
};

export const theatreTrailers: Media[] = [
  toVideo("montu-master-trailer", {
    title: "Montu Master",
    caption: "A Hindi monologue play",
    badge: "Trailer",
    alt: "Montu Master — trailer",
  }),
  toVideo("lj-workshop", {
    title: "LJ Workshop",
    caption: "Inside our acting workshop",
    badge: "Workshop",
    alt: "LJ Workshop — video",
  }),
];

export const theatreVoices: Media[] = [
  toVideo("review-mitra-gadhvi", { title: "Mitra Gadhvi", alt: "Video review by Mitra Gadhvi" }),
  toVideo("review-ankit-gor", { title: "Ankit Gor", alt: "Video review by Ankit Gor" }),
  toVideo("review-pratik-rathod", { title: "Pratik Rathod", alt: "Video review by Pratik Rathod" }),
  toVideo("review-audience", { title: "Review reel", alt: "Review reel — moments from the show" }),
  // Repeated so the review deck has an odd count: two cards on each side of the front one.
  toVideo("review-pratik-rathod", { title: "Pratik Rathod", alt: "Video review by Pratik Rathod" }),
];

export const theatreGlimpses: Media[] = [
  ...theatreMedia.reviews.map((m, i) =>
    toMedia(m, {
      alt: `Review of Montu Master by Shrunali Vadhwa, page ${i + 1}`,
      title: "Review · Montu Master",
      caption: `By Shrunali Vadhwa — page ${i + 1} of ${theatreMedia.reviews.length}`,
    }),
  ),
  ...theatreMedia.glimpses.map((m, i) => toMedia(m, { alt: `Behind the scenes glimpse ${i + 1}` })),
];

