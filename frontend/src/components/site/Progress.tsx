import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { SectionTitle } from "./SectionTitle";

const data = {
  "Month 1": { density: 62, scalp: 58, adherence: 71, recovery: "9 mo" },
  "Month 2": { density: 70, scalp: 72, adherence: 84, recovery: "6 mo" },
  "Month 4": { density: 84, scalp: 89, adherence: 92, recovery: "2 mo" },
} as const;

const months = Object.keys(data) as Array<keyof typeof data>;

export function ProgressTracker() {
  const [active, setActive] = useState<keyof typeof data>("Month 4");
  const d = data[active];

  const cards = [
    { l: "Hair Density", v: `${d.density}%`, sub: "vs 54% baseline" },
    { l: "Scalp Health", v: `${d.scalp}%`, sub: "redness reduced" },
    { l: "Routine Adherence", v: `${d.adherence}%`, sub: "rituals completed" },
    { l: "Est. Recovery", v: d.recovery, sub: "to full target" },
  ];

  return (
    <section className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="Progress Tracker"
          title={<>Watch growth happen <span className="gold-text">month by month</span></>}
        />

        <div className="mt-12 reveal">
          <div className="flex justify-center gap-2 mb-10">
            {months.map((m) => (
              <button
                key={m}
                onClick={() => setActive(m)}
                className={`rounded-full px-6 py-2.5 text-sm transition ${
                  active === m ? "bg-gold text-primary-foreground" : "gold-border text-foreground/80 hover:bg-surface"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {cards.map((c, i) => (
              <div
                key={c.l}
                className="card-luxe rounded-3xl p-7"
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{c.l}</div>
                <div className="mt-3 font-display text-5xl gold-text">{c.v}</div>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-teal">
                  <TrendingUp className="h-3 w-3" /> {c.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
