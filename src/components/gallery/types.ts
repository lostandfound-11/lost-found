export type Media = {
  /** Image source — for videos, this is the poster frame. */
  src: string;
  width: number;
  height: number;
  /** Tiny base64 placeholder shown while the full image loads. */
  blur: string;
  alt: string;
  title?: string;
  caption?: string;
  /** Short credit lines, e.g. "Directed by Hem". */
  credits?: string[];
  /** When set, this item is a video (mp4) and `src` is its poster. */
  video?: string;
  /** Video length in seconds. */
  duration?: number;
  /** YouTube video id — when set, the viewer embeds it and `src` is its thumbnail. */
  youtube?: string;
  /** Small label on video cards, e.g. "Trailer". */
  badge?: string;
};
