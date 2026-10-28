import Link from "next/link";
import { cn } from "@/lib/utils";
import { Arrow } from "./Arrow";

type Variant = "primary" | "outline";

const variants: Record<Variant, string> = {
  primary: "border border-accent bg-accent text-background hover:bg-transparent hover:text-accent",
  outline: "border border-foreground/25 text-foreground hover:border-accent hover:text-accent",
};

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({ href, variant = "primary", arrow = true, className, children }: ButtonLinkProps) {
  const classes = cn(
    "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] transition-colors duration-300",
    variants[variant],
    className,
  );
  const content = (
    <>
      {children}
      {arrow && (
        <Arrow className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      )}
    </>
  );

  // Plain anchor for mailto:/tel:/external links; next/link for internal routes.
  return /^(mailto:|tel:|https?:)/.test(href) ? (
    <a href={href} className={classes}>{content}</a>
  ) : (
    <Link href={href} className={classes}>{content}</Link>
  );
}
