import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { Sparkle } from "@/components/ui/Sparkle";

/** Infinite horizontal ticker of big display words, alternating solid/outlined. */
export function Marquee({ words, className }: { words: readonly string[]; className?: string }) {
  // Repeat so a single copy is always wider than the viewport, then render two copies for a seamless loop.
  const run = [...words, ...words];
  return (
    <div aria-hidden className={cn("relative overflow-hidden", className)}>
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {run.map((word, i) => (
              <Fragment key={`${word}-${i}`}>
                <span
                  className={cn(
                    "px-5 font-display text-5xl font-extrabold uppercase tracking-tight md:px-10 md:text-8xl",
                    i % 2 === 1 && "text-outline",
                  )}
                >
                  {word}
                </span>
                <Sparkle className="size-6 shrink-0 text-accent md:size-10" />
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
