import CursorGlow from "@/components/CursorGlow";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import AboutMe from "@/components/AboutMe";
import Services from "@/components/Services";
import Process from "@/components/Process";
import Works from "@/components/Works";
import Playground from "@/components/Playground";
import OngoingProjects from "@/components/OngoingProjects";
import InspirationInsights from "@/components/InspirationInsights";
import Workstations from "@/components/Workstations";
import ThankYou from "@/components/ThankYou";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* Premium cursor glowing spotlight tracker */}
      <CursorGlow />

      {/* Floating Centered Pill Navbar */}
      <Navbar />

      {/* Hero section */}
      <Hero />

      {/* Services & Expertise section (light theme) */}
      <Services />

      {/* Process section (dark theme) */}
      <Process />

      {/* Interactive Compact About Me section */}
      <AboutMe />

      {/* Featured Works section (dark theme) */}
      <Works />

      {/* Optional owner-managed projects in progress */}
      <OngoingProjects />

      {/* Owner-managed inspiration, intentionally empty until published */}
      <InspirationInsights />

      {/* Existing tools from the editable owner profile */}
      <Workstations />

      {/* Interactive Physics Sandbox Playground (dark theme) */}
      <Playground />

      <ThankYou />

      {/* Contact Section & Footer (light/dark adaptive) */}
      <Contact />
    </div>
  );
}

export const metadata = {
  title: "Bima | Professional UI/UX Frontend Designer Portfolio",
  description: "Ultra-premium personal portfolio website showcasing clean, thoughtful user interfaces, wireframes, and front-end designs by Bima.",
};
