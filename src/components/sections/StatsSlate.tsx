import { CountUp } from "@/components/effects/CountUp";
import { cn } from "@/lib/utils";

type Stat = { value: string; label: string };

const slate = ["Roll", "Scene", "Take", "Reach"];

/**
 * Key numbers as a row of quiet glass cards: slate marking, a counting number and a label, with a
 * thin line along the bottom that runs across when the row scrolls into view (`.stat-fill`).
 */
export function StatsSlate({ stats, className }: { stats: readonly Stat[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4", className)}>
      {stats.map((s, i) => (
        <div
          key={s.label}
          className="group relative overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/[0.03] px-5 pb-6 pt-5 transition-colors duration-500 hover:border-foreground/25 hover:bg-foreground/[0.06] md:px-7 md:pb-7 md:pt-6"
        >
          {/* Soft light that gathers under the pointer's card */}
          <span
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-foreground/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
          />
          <dt className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-muted">
            <span>{slate[i] ?? "Shot"}</span>
            <span className="tabular-nums text-foreground/40">{String(i + 1).padStart(2, "0")}</span>
          </dt>
          <dd className="mt-5 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-none tracking-tight">
            <CountUp value={s.value} />
          </dd>
          <p className="mt-2 text-xs uppercase tracking-[0.18em] text-foreground/60">{s.label}</p>
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-foreground/10">
            <span className="stat-fill block h-full origin-left bg-accent/70" style={{ transitionDelay: `${300 + i * 150}ms` }} />
          </span>
        </div>
      ))}
    </dl>
  );
}
