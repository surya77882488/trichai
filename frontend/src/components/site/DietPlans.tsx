import { Leaf } from "lucide-react";
import { SectionTitle } from "./SectionTitle";

const plans = [
  {
    name: "Iron Deficiency Plan",
    tag: "Anemia-driven shedding",
    meals: { Breakfast: "Spinach & egg paratha + dates", Lunch: "Rajma chawal + beetroot salad", Snack: "Roasted pumpkin seeds", Dinner: "Quinoa khichdi + amla shot" },
  },
  {
    name: "Protein + Biotin Plan",
    tag: "Brittle, slow growth",
    meals: { Breakfast: "Greek yogurt + walnut + chia", Lunch: "Grilled paneer wrap", Snack: "Boiled eggs + almond butter", Dinner: "Lentil soup + tofu stir-fry" },
  },
  {
    name: "DHT-Blocker Plan",
    tag: "Hereditary hairline loss",
    meals: { Breakfast: "Green tea + flaxseed oats", Lunch: "Pumpkin curry + brown rice", Snack: "Sesame ladoo (1 pc)", Dinner: "Salmon / chickpea bowl" },
  },
  {
    name: "Hormonal Balance Plan",
    tag: "PCOS / postpartum",
    meals: { Breakfast: "Cinnamon banana smoothie", Lunch: "Millet bowl + grilled chicken", Snack: "Spearmint tea + berries", Dinner: "Sweet potato + sautéed greens" },
  },
];

export function DietPlans() {
  return (
    <section className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="Diet Plan Generator"
          title={<>Eat for <span className="gold-text">your follicles</span></>}
          desc="AI-tuned meal plans, indexed against the deficiency profile from your scan."
        />

        <div className="mt-14 grid md:grid-cols-2 gap-6">
          {plans.map((p, i) => (
            <div
              key={p.name}
              className="reveal card-luxe rounded-3xl p-7"
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl">{p.name}</h3>
                  <p className="text-xs uppercase tracking-wider text-gold mt-1.5">{p.tag}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-background/50 gold-border flex items-center justify-center text-gold">
                  <Leaf className="h-4 w-4" />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {Object.entries(p.meals).map(([slot, meal]) => (
                  <div key={slot} className="flex items-baseline gap-3 border-b border-border/60 pb-2 last:border-0">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground w-20 flex-shrink-0">
                      {slot}
                    </span>
                    <span className="text-sm text-foreground/90">{meal}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
