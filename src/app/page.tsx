import { Hero } from "@/components/sections/Hero";
import { Productions } from "@/components/sections/Productions";
import { About } from "@/components/sections/About";
import { Clients } from "@/components/sections/Clients";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Productions />
      <About />
      <Clients />
      <Contact />
    </>
  );
}
