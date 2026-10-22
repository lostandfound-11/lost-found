import { Container } from "@/components/ui/Container";
import { Accent } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="flex flex-1 items-center pb-20 pt-36">
      <Container>
        <p className="text-xs uppercase tracking-[0.3em] text-accent">Error 404 · Scene missing</p>
        <h1 className="mt-6 font-display text-[clamp(3rem,12vw,9rem)] font-extrabold uppercase leading-[0.85] tracking-tight">
          Still <Accent>lost.</Accent>
        </h1>
        <p className="mt-6 max-w-md text-muted">The page you&apos;re looking for has left the stage.</p>
        <ButtonLink href="/" className="mt-10">
          Back home
        </ButtonLink>
      </Container>
    </section>
  );
}
