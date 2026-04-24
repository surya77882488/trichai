import { Brain, LineChart, Package, Apple, ListChecks, Stethoscope } from "lucide-react";
import { SectionTitle } from "./SectionTitle";

const features = [
  { i: Brain, t: "AI Root Cause Engine", d: "Diagnoses the why behind your hair fall — DHT, stress, diet, hormones." },
  { i: LineChart, t: "Monthly Progress Tracking", d: "Side-by-side scalp comparisons every 30 days, automatically." },
  { i: Package, t: "Unbiased Product Matching", d: "We score 500+ brands by ingredient — never by paid placement." },
  { i: Apple, t: "AI Diet Plan Generator", d: "Meals tuned to your deficiency — iron, biotin, protein, zinc." },
  { i: ListChecks, t: "Daily Accountability", d: "A morning-evening-night ritual that compounds into real growth." },
  { i: Stethoscope, t: "Dermatologist Connect", d: "Same-day video consults with board-certified trichologists." },
];

export function Features() {
  return (
    <section className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="The Platform"
          title={<>Six pillars of <span className="gold-text">true hair recovery</span></>}
          desc="A complete operating system for your scalp — built with dermatologists, refined by AI."
        />

        <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.i;
            return (
              <div
                key={f.t}
                className="reveal card-luxe rounded-3xl p-8 group"
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="h-12 w-12 rounded-2xl bg-background/50 gold-border flex items-center justify-center text-gold group-hover:scale-110 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-xl text-muted-foreground/40">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="font-display text-2xl">{f.t}</h3>
                <p className="mt-3 text-muted-foreground leading-relaxed">{f.d}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
