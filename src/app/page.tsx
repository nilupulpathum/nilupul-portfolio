import { About } from "@/components/about";
import { ContactBand } from "@/components/contact-band";
import { GithubFigures } from "@/components/github-figures";
import { Hero } from "@/components/hero";
import { WorkSection } from "@/components/work-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <WorkSection />
      <GithubFigures />
      <About />
      <ContactBand />
    </>
  );
}
