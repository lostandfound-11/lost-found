"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the mobile menu is open: lock page scroll, close on Escape or when resized up to desktop.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = () => desktop.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onChange);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onChange);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Mobile full-screen menu (kept outside the blurred bar so `fixed` covers the viewport) */}
      <div
        id="mobile-nav"
        inert={!open}
        className={cn(
          "fixed inset-0 flex flex-col bg-background transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] md:hidden",
          open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgb(193_39_45/0.25),transparent_60%)]"
        />
        <Container className="relative flex flex-1 flex-col justify-center pt-20">
          <nav aria-label="Mobile" className="flex flex-col">
            {[...siteConfig.nav, ...siteConfig.productions.map((p) => ({ label: p.title, href: p.href }))].map(
              (item, i) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  style={{ transitionDelay: open ? `${200 + i * 60}ms` : "0ms" }}
                  className={cn(
                    "flex items-baseline gap-4 py-2 font-display text-[clamp(2.25rem,11vw,3.5rem)] font-bold uppercase leading-none tracking-tight transition-all duration-500 active:text-accent",
                    open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
                  )}
                >
                  <span className="font-sans text-xs font-medium text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              ),
            )}
          </nav>
        </Container>
        <Container className="relative space-y-1 border-t border-foreground/10 py-6 text-sm text-muted">
          <a href={`mailto:${siteConfig.contact.email}`} className="block break-all">
            {siteConfig.contact.email}
          </a>
          <a href={siteConfig.contact.phoneHref} className="block">
            {siteConfig.contact.phone}
          </a>
        </Container>
      </div>

      <div
        className={cn(
          "relative border-b transition-colors duration-500",
          scrolled && !open
            ? "border-foreground/10 bg-background/70 backdrop-blur-md"
            : "border-transparent",
        )}
      >
        <Container className="flex h-16 items-center justify-between md:h-20">
          <Link href="/" aria-label={`${siteConfig.name} — home`} onClick={() => setOpen(false)}>
            <Logo alt="" className="w-[78px] md:w-[92px]" sizes="92px" />
          </Link>

          <nav className="hidden items-center gap-10 md:flex" aria-label="Main">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="relative text-xs font-medium uppercase tracking-[0.2em] text-foreground/75 transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:text-foreground hover:after:origin-left hover:after:scale-x-100"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <ButtonLink href="/#contact" variant="outline" className="hidden px-5 py-2.5 text-xs md:inline-flex">
            Let&apos;s talk
          </ButtonLink>

          <button
            type="button"
            className="-mr-2 flex items-center gap-3 p-2 text-xs font-medium uppercase tracking-[0.2em] md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden>{open ? "Close" : "Menu"}</span>
            <span aria-hidden className="relative block h-3 w-6">
              <span
                className={cn(
                  "absolute left-0 h-px w-6 bg-current transition-all duration-300",
                  open ? "top-1/2 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-px bg-current transition-all duration-300",
                  open ? "top-1/2 w-6 -rotate-45" : "bottom-0 w-4",
                )}
              />
            </span>
          </button>
        </Container>
      </div>
    </header>
  );
}
