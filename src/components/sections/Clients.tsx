import Image from "next/image";
import { clients } from "@/config/clients";
import { Accent, Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/effects/Reveal";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** A client logo, in its real colours, printed on an ivory ticket stub ("Admit one"). */
function Ticket({ client, index }: { client: (typeof clients)[number]; index: number }) {
  return (
    <div
      className={cn(
        "group relative flex h-36 overflow-hidden rounded-xl bg-[#efe8da] text-[#0a0908] shadow-[0_18px_30px_-18px_rgb(0_0_0/0.9)] transition-all duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:-translate-y-1.5 hover:shadow-[0_24px_40px_-16px_rgb(244_183_64/0.45)] md:h-44",
        index % 2 ? "hover:rotate-[1.2deg]" : "hover:-rotate-[1.2deg]",
      )}
    >
      {/* Logo */}
      <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
        <div className="relative min-h-0 flex-1">
          <Image
            src={client.logo}
            alt={client.name}
            fill
            sizes="(min-width: 1024px) 18vw, (min-width: 640px) 26vw, 40vw"
            className="object-contain transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <p className="mt-3 truncate font-mono text-[9px] uppercase tracking-[0.2em] text-[#0a0908]/55 md:text-[10px]">
          {client.name}
        </p>
      </div>

      {/* Perforation + stub */}
      <div className="relative flex w-10 shrink-0 items-center justify-center border-l-2 border-dashed border-[#0a0908]/20 md:w-12">
        <span aria-hidden className="absolute -left-[9px] -top-2 size-4 rounded-full bg-background" />
        <span aria-hidden className="absolute -bottom-2 -left-[9px] size-4 rounded-full bg-background" />
        <span className="rotate-180 font-mono text-[9px] font-bold uppercase tracking-[0.3em] [writing-mode:vertical-rl] md:text-[10px]">
          <span className="hidden md:inline">Admit one · </span>
          <span className="text-crimson">No. {pad(index + 1)}</span>
        </span>
      </div>
    </div>
  );
}

export function Clients() {
  return (
    <Section id="clients">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <Reveal className="lg:col-span-7">
          <SectionHeading
            index="03"
            eyebrow="Clients"
            title={
              <>
                Brands &amp; partners who trusted the <Accent>story</Accent>
              </>
            }
            className="mb-0 md:mb-0"
          />
        </Reveal>
        <Reveal delay={100} className="lg:col-span-4 lg:col-start-9">
          <p className="leading-relaxed text-muted md:text-lg">
            Proudly collaborating with brands, organisations and creative partners.
          </p>
        </Reveal>
      </div>

      <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 md:mt-20 md:gap-5 lg:grid-cols-4">
        {clients.map((client, i) => (
          <li key={client.logo}>
            <Reveal delay={(i % 4) * 80}>
              <Ticket client={client} index={i} />
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
