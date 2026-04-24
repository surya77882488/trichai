import { SectionTitle } from "./SectionTitle";

const tiers = [
  {
    name: "Starter",
    price: 299,
    tag: "Begin the journey",
    feats: [
      ["Monthly AI scalp scan", true],
      ["Daily ritual checklist", true],
      ["Basic diet plan", true],
      ["AI Hair Coach chat", false],
      ["Dermatologist consults", false],
      ["Family profiles", false],
    ] as const,
  },
  {
    name: "Pro",
    price: 799,
    tag: "Most loved",
    featured: true,
    feats: [
      ["Weekly AI scalp scans", true],
      ["Daily ritual + reminders", true],
      ["Personalized diet plan", true],
      ["Unlimited AI Coach", true],
      ["2 dermatologist consults / mo", true],
      ["Family profiles", false],
    ] as const,
  },
  {
    name: "Family",
    price: 1499,
    tag: "Up to 4 members",
    feats: [
      ["Unlimited scans for 4", true],
      ["Daily rituals × 4", true],
      ["4 personalized diet plans", true],
      ["Unlimited AI Coach", true],
      ["6 derm consults / mo", true],
      ["Shared family dashboard", true],
    ] as const,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="Pricing"
          title={<>Membership <span className="gold-text">that pays back</span></>}
          desc="One subscription. Replaces serums, supplements, and consult fees."
        />

        <div className="mt-14 grid md:grid-cols-3 gap-6">
          {tiers.map((t, i) => (
            <div
              key={t.name}
              className={`reveal rounded-3xl p-8 relative ${
                t.featured
                  ? "bg-gradient-to-b from-surface-elevated to-surface gold-border shadow-glow scale-[1.02]"
                  : "card-luxe"
              }`}
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              {t.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center rounded-full bg-gold px-4 py-1 text-xs font-medium text-primary-foreground tracking-wider uppercase">
                  {t.tag}
                </div>
              )}
              <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                {t.featured ? "Pro" : t.name}
              </div>
              {!t.featured && <div className="mt-1 text-sm text-gold">{t.tag}</div>}
              {t.featured && <div className="mt-1 text-sm text-gold opacity-0">.</div>}

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-5xl gold-text">₹{t.price}</span>
                <span className="text-muted-foreground text-sm">/ month</span>
              </div>

              <ul className="mt-8 space-y-3.5">
                {t.feats.map(([f, yes]) => (
                  <li key={f as string} className="flex items-start gap-3 text-sm">
                    <span className={`mt-0.5 ${yes ? "text-gold" : "text-muted-foreground/40"}`}>
                      {yes ? "✦" : "✕"}
                    </span>
                    <span className={yes ? "text-foreground/90" : "text-muted-foreground/50 line-through"}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                className={`mt-9 w-full rounded-full py-3 text-sm font-medium transition ${
                  t.featured
                    ? "bg-gold text-primary-foreground hover:brightness-110"
                    : "gold-border hover:bg-surface"
                }`}
              >
                Choose {t.name}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
