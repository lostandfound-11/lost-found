import { cn } from "@/lib/utils";
import { Container } from "./Container";

type SectionProps = {
  id?: string;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
};

/** Page section wrapper: consistent vertical rhythm + anchor offset for the fixed header. */
export function Section({ id, className, containerClassName, children }: SectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-16 py-24 md:py-32", className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}

/** Small "(01) —— About" label used above headings. */
export function SectionLabel({ index, label, className }: { index?: string; label: string; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-xs font-medium uppercase tracking-[0.3em] text-muted", className)}>
      {index && <span className="text-accent">({index})</span>}
      <span aria-hidden className="h-px w-10 bg-foreground/25" />
      {label}
    </p>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  className,
}: {
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-12 md:mb-16", className)}>
      {eyebrow && <SectionLabel index={index} label={eyebrow} />}
      <h2 className="mt-6 max-w-4xl font-display text-[clamp(2.1rem,5.5vw,4.75rem)] font-bold uppercase leading-[0.95] tracking-tight text-balance">
        {title}
      </h2>
    </div>
  );
}

/** Editorial serif-italic accent word, e.g. <Accent>found.</Accent> */
export function Accent({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <em className={cn("font-serif font-normal normal-case italic tracking-normal text-accent [text-shadow:0_0_28px_rgb(255_255_255/0.22)]", className)}>
      {children}
    </em>
  );
}
