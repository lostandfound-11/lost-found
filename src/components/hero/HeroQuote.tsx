import { cn } from "@/lib/utils";

/**
 * The hero quote — one string per line. Wrap a word in *asterisks* to set it as the
 * serif-italic highlight.
 */
const QUOTE = ["Lost in every language.", "*Found* in every story."];

/** Delay before the first letter, and the stagger between letters (left to right, line after line). */
const START_MS = 300;
const STAGGER_MS = 45;

/** Hero: a single centred quote whose letters soften into view one after another. */
export function HeroQuote() {
  let n = 0;

  return (
    <blockquote
      aria-label={QUOTE.join(" ").replace(/\*/g, "")}
      className="font-display text-[clamp(1.9rem,4.4vw,4.25rem)] font-bold leading-[1.08] tracking-tight text-balance"
    >
      {QUOTE.map((line) => (
        <span key={line} aria-hidden className="block">
          {line.split(" ").map((word, w) => {
            const accent = /^\*.+\*/.test(word);
            return (
              <span key={w}>
                {w > 0 && " "}
                {/* Keep each word's letters together so lines only break between words */}
                <span
                  className={cn(
                    "inline-block whitespace-nowrap",
                    accent &&
                      "font-serif text-[1.12em] font-normal italic leading-none tracking-normal text-accent [text-shadow:0_0_40px_rgb(255_255_255/0.3)]",
                  )}
                >
                  {[...word.replace(/\*/g, "")].map((char, c) => (
                    <span key={c} className="quote-char" style={{ animationDelay: `${START_MS + n++ * STAGGER_MS}ms` }}>
                      {char}
                    </span>
                  ))}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </blockquote>
  );
}
