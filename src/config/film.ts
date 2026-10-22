import type { Media } from "@/components/gallery/types";
import { filmMedia } from "./film-media";
import { filmVideos } from "./film-videos";

// Words for the film page. Image sizes/placeholders live in the generated `film-media.ts`
// and `film-videos.ts`; edit titles and captions here.

type GeneratedImage = { src: string; width: number; height: number; blur: string; slug: string };

const image = (m: GeneratedImage, extra: Partial<Media> & { alt: string }): Media => ({
  src: m.src,
  width: m.width,
  height: m.height,
  blur: m.blur,
  ...extra,
});

export const filmStats = [
  { value: "50+", label: "Ad films" },
  { value: "15+", label: "Short films" },
  { value: "100+", label: "Photoshoots" },
  { value: "500K+", label: "Audience reach" },
] as const;

// Ad films use their designed thumbnails as posters, with video metadata from the files.
const adFilm = (key: keyof typeof filmVideos, poster: number, title: string): Media => {
  const v = filmVideos[key];
  return {
    ...image(filmMedia.adPosters[poster], { alt: `${title} — ad film` }),
    video: v.video,
    width: v.width,
    height: v.height,
    duration: v.duration,
    title,
    caption: "Ad film",
    badge: "Ad film",
  };
};

export const filmAds: Media[] = [
  adFilm("ad-shaadi-com", 0, "Shaadi.com"),
  adFilm("ad-beardo", 1, "Beardo"),
  adFilm("ad-nooree", 2, "Nooree"),
];

const shortFilmDetails = [
  { youtube: "dF2FQRVX_js", title: "Still Rolling" },
  { youtube: "lrc6vaf2vA4", title: "Ashes" },
  { youtube: "XzLI9VB2oMM", title: "Tomorrow" },
  { youtube: "GQURVUWvmYU", title: "Emergency" },
  { youtube: "oGJPhQUNp4o", title: "A Girl Exists" },
];

export const filmShorts: Media[] = filmMedia.shortFilms.map((m, i) =>
  image(m, {
    ...shortFilmDetails[i],
    alt: `${shortFilmDetails[i].title} — short film`,
    caption: "Short film · Lost & Found Productions",
  }),
);

const doc = (key: keyof typeof filmVideos, title: string): Media => {
  const v = filmVideos[key];
  return { src: v.src, video: v.video, width: v.width, height: v.height, blur: v.blur, duration: v.duration, title, alt: `${title} — documentation film`, badge: "Documentary" };
};

export const filmDocs: Media[] = [
  doc("doc-wdcs-delhi", "WDCS Delhi"),
  doc("doc-wdcs-premiere", "WDCS Premiere"),
  doc("doc-wdcs-chennai", "WDCS Chennai"),
  doc("doc-ag-by-the-numbers", "AG By the Numbers"),
  doc("doc-ananda-global", "Ananda Global"),
  doc("doc-annual-function", "Annual Function"),
];

export const filmPosters: Media[] = filmMedia.posters.map((m, i) =>
  image(m, { alt: `Poster design ${i + 1}`, title: `Poster ${String(i + 1).padStart(2, "0")}`, caption: "Poster design" }),
);

export const filmPhotography = [
  {
    key: "product",
    label: "Product",
    items: filmMedia.product.map((m, i) => image(m, { alt: `Product photoshoot ${i + 1}`, caption: "Product photoshoot" })),
  },
  {
    key: "fashion",
    label: "Fashion",
    items: filmMedia.fashion.map((m, i) => image(m, { alt: `Fashion photography ${i + 1}`, caption: "Fashion photography" })),
  },
  {
    key: "audio-post",
    label: "Audio post production",
    items: filmMedia.audioPost.map((m, i) => image(m, { alt: `Audio post production ${i + 1}`, caption: "Audio post production" })),
  },
];
