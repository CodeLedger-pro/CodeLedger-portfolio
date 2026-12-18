import { Blueprint } from "@/components/Blueprint";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Process } from "@/components/Process";
import { Services } from "@/components/Services";
import { ThemeController } from "@/components/ThemeController";
import { Work } from "@/components/Work";
import { getBlueprintItems, getProcess, getProjects } from "@/lib/api";

// Avoid build-time fetches to localhost (Vercel has no local Express API).
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [projects, process, blueprintItems] = await Promise.all([
    getProjects(),
    getProcess(),
    getBlueprintItems(),
  ]);

  return (
    <ThemeController>
      <main>
        <Hero />
        <Marquee />
        <Services />
        <Blueprint items={blueprintItems} />
        <Work projects={projects} />
        <Process steps={process} />
        <Contact />
      </main>
      <Footer />
    </ThemeController>
  );
}
