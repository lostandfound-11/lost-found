import { CountUp } from "@/components/effects/CountUp";
import { cn } from "@/lib/utils";

type Stat = { value: string; label: string };

const stripes =
  "repeating-linear-gradient(-55deg, var(--foreground) 0 22px, var(--background) 22px 44px)";

/** Numbers presented on a film clapperboard (slate). */
export function StatsSlate({ stats, className }: { stats: readonly Stat[]; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-foreground/15 bg-surface", className)}>
      {/* Clapper sticks */}
      <div aria-hidden className="h-7 md:h-9" style={{ background: stripes }} />
      <div aria-hidden className="h-2 bg-background" />
      <div aria-hidden className="h-5 opacity-70 md:h-6" style={{ background: stripes, backgroundPosition: "22px 0" }} />

      {/* Slate fields */}
      <dl className="grid grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={cn(
              "border-foreground/10 px-5 py-8 md:px-8 md:py-10",
              i % 2 === 1 && "border-l",
              i >= 2 && "border-t lg:border-t-0",
              i === 2 && "lg:border-l",
            )}
          >
            <dt className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted md:text-[11px]">
              <span className="text-accent">{["Roll", "Scene", "Take", "Reach"][i] ?? "Shot"}</span>
              <span aria-hidden className="h-px flex-1 bg-foreground/15" />
            </dt>
            <dd className="mt-4 font-display text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold leading-none tracking-tight">
              <CountUp value={s.value} />
            </dd>
            <p className="mt-3 text-xs uppercase tracking-[0.2em] text-foreground/70 md:text-sm">{s.label}</p>
          </div>
        ))}
      </dl>
    </div>
  );
}
