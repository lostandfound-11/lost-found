import Link from "next/link";
import { cacheLife } from "next/cache";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { Accent } from "@/components/ui/Section";
import { Arrow } from "@/components/ui/Arrow";
import { LocalTime } from "@/components/effects/LocalTime";

// Cache Components forbids `new Date()` in the prerendered shell, so the year is cached.
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const heading = "mb-5 text-[11px] font-medium uppercase tracking-[0.3em] text-muted";
const link = "text-foreground/80 transition-colors duration-300 hover:text-accent";

export function Footer() {
  const { email, phone, phoneHref, location } = siteConfig.contact;
  const explore = [...siteConfig.nav.slice(1), ...siteConfig.productions.map((p) => ({ label: p.title, href: p.href }))];

  return (
    <footer className="relative overflow-hidden border-t border-foreground/15 pt-20 md:pt-24">
      {/* Glowing hairline + soft stage light */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-80" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(ellipse_50%_100%_at_50%_0%,rgb(255_255_255/0.1),transparent_70%)]"
      />

      <Container className="grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-12 lg:col-span-5">
          <Link href="/" aria-label={`${siteConfig.name} — home`} className="inline-block">
            <Logo alt="" className="w-28 md:w-32" sizes="128px" />
          </Link>
          <p className="mt-7 max-w-sm font-serif text-2xl leading-snug md:text-[1.75rem]">
            Every unforgettable story deserves to be <Accent>found.</Accent>
          </p>
          <ButtonLink href={`mailto:${email}`} className="mt-8">
            Start a project
          </ButtonLink>
        </div>

        <nav aria-label="Footer" className="md:col-span-5 lg:col-span-2 lg:col-start-8">
          <p className={heading}>Explore</p>
          <ul className="space-y-3">
            {explore.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-7 lg:col-span-3">
          <p className={heading}>Get in touch</p>
          <ul className="space-y-3">
            <li>
              <a href={`mailto:${email}`} className={`${link} break-all`}>
                {email}
              </a>
            </li>
            <li>
              <a href={phoneHref} className={link}>
                {phone}
              </a>
            </li>
            <li className="text-muted">{location}</li>
          </ul>
          {siteConfig.socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
              {siteConfig.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer" className={link}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      <Container className="mt-16 md:mt-20">
        <div className="flex flex-col gap-4 border-t border-foreground/10 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear /> {siteConfig.name}
          </p>
          <p className="flex items-center gap-2 uppercase tracking-[0.2em]">
            <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent" />
            Ahmedabad <LocalTime /> IST
          </p>
          <a
            href="#"
            className="group inline-flex items-center gap-2 uppercase tracking-[0.2em] transition-colors hover:text-foreground"
          >
            Back to top
            <span className="flex size-7 items-center justify-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:text-accent">
              <Arrow className="size-3.5 -rotate-45" />
            </span>
          </a>
        </div>
      </Container>
    </footer>
  );
}
