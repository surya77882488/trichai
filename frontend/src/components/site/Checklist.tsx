import { useMemo, useState } from "react";
import { Sun, Moon, Star, Flame, Check } from "lucide-react";
import { SectionTitle } from "./SectionTitle";

const sections = [
  {
    key: "morning",
    title: "Morning",
    icon: Sun,
    items: ["Take biotin + iron vitamins", "Protein-rich breakfast (eggs / paneer)", "5-min scalp massage with rosemary oil"],
  },
  {
    key: "evening",
    title: "Evening",
    icon: Star,
    items: ["Sip green tea (DHT blocker)", "Apply growth serum to thinning zones", "Hydration check — 2L done?"],
  },
  {
    key: "night",
    title: "Night",
    icon: Moon,
    items: ["4-7-8 breathing for cortisol", "Silk pillow swap", "Log mood + sleep in app"],
  },
];

export function Checklist() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setDone((d) => ({ ...d, [id]: !d[id] }));

  const total = sections.reduce((n, s) => n + s.items.length, 0);
  const completed = useMemo(() => Object.values(done).filter(Boolean).length, [done]);
  const pct = Math.round((completed / total) * 100);

  return (
    <section className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="Daily Ritual"
          title={<>Small acts. <span className="gold-text">Compounded growth.</span></>}
          desc="Your personalized daily checklist — built to make consistency feel luxurious."
        />

        <div className="mt-12 reveal card-luxe rounded-3xl p-8 max-w-3xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Today's progress</div>
              <div className="font-display text-3xl mt-1">
                {completed} <span className="text-muted-foreground/60">/ {total}</span>
                <span className="ml-3 gold-text text-2xl">{pct}%</span>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full gold-border px-4 py-2">
              <Flame className="h-4 w-4 text-gold" />
              <span className="text-sm">14-day streak</span>
            </div>
          </div>

          <div className="mt-5 h-2 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold via-gold-soft to-teal transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="mt-9 grid md:grid-cols-3 gap-8">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.key}>
                  <div className="flex items-center gap-2 mb-4 text-gold">
                    <Icon className="h-4 w-4" />
                    <span className="text-xs uppercase tracking-[0.2em]">{s.title}</span>
                  </div>
                  <ul className="space-y-3">
                    {s.items.map((it) => {
                      const id = `${s.key}-${it}`;
                      const isDone = !!done[id];
                      return (
                        <li key={id}>
                          <button
                            onClick={() => toggle(id)}
                            className="w-full flex items-start gap-3 text-left group"
                          >
                            <span
                              className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center flex-shrink-0 transition ${
                                isDone ? "bg-gold border-gold" : "border-border group-hover:border-gold/60"
                              }`}
                            >
                              {isDone && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
                            </span>
                            <span
                              className={`text-sm leading-snug transition ${
                                isDone ? "line-through text-muted-foreground/60" : "text-foreground/90"
                              }`}
                            >
                              {it}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
