import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { ScalpScan } from "@/components/site/ScalpScan";
import { Features } from "@/components/site/Features";
import { HairCoach } from "@/components/site/HairCoach";
import { Checklist } from "@/components/site/Checklist";
import { Doctors } from "@/components/site/Doctors";
import { DietPlans } from "@/components/site/DietPlans";
import { ProgressTracker } from "@/components/site/Progress";
import { Testimonials } from "@/components/site/Testimonials";
import { Pricing } from "@/components/site/Pricing";
import { Footer } from "@/components/site/Footer";
import { useReveal } from "@/hooks/use-reveal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TrichAI — Luxury AI Hair Health Clinic" },
      {
        name: "description",
        content:
          "Scan your scalp, meet your AI hair coach, book trichologists, and follow a personalized recovery ritual — built on deep dermatology AI.",
      },
      { property: "og:title", content: "TrichAI — Luxury AI Hair Health Clinic" },
      {
        property: "og:description",
        content: "Deep AI scalp analysis, personalized rituals, and dermatologist consults.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  useReveal();
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <Nav />
      <Hero />
      <ScalpScan />
      <Features />
      <HairCoach />
      <Checklist />
      <Doctors />
      <DietPlans />
      <ProgressTracker />
      <Testimonials />
      <Pricing />
      <Footer />
    </main>
  );
}
