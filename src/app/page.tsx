import { Hero } from "@/components/sections/Hero";
import { DisciplinesMarquee } from "@/components/sections/DisciplinesMarquee";
import { Productions } from "@/components/sections/Productions";
import { About } from "@/components/sections/About";
import { Clients } from "@/components/sections/Clients";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <DisciplinesMarquee />
      <Productions />
      <About />
      <Clients />
      <Contact />
    </>
  );
}
