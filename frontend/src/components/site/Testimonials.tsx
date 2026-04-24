import { Star, Quote } from "lucide-react";
import { SectionTitle } from "./SectionTitle";

const items = [
  { name: "Priya R.", city: "Mumbai", cond: "Postpartum shedding", months: 5, quote: "The coach replied at 2 AM about my breakfast plan. Six months in, my parting line is closed." },
  { name: "Arjun K.", city: "Bangalore", cond: "Hereditary hairline", months: 7, quote: "Tried minoxidil for years. The AI plan finally addressed the why — DHT and zinc. Scan says +18% density." },
  { name: "Nadia S.", city: "Delhi", cond: "PCOS hair thinning", months: 4, quote: "The diet plan changed everything. I look forward to my morning routine like a spa moment." },
];

export function Testimonials() {
  return (
    <section className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="Real Results"
          title={<>Stories from <span className="gold-text">our community</span></>}
        />

        <div className="mt-14 grid md:grid-cols-3 gap-6">
          {items.map((t, i) => (
            <div key={t.name} className="reveal card-luxe rounded-3xl p-8 relative" style={{ transitionDelay: `${i * 80}ms` }}>
              <Quote className="absolute top-6 right-6 h-8 w-8 text-gold/20" />
              <div className="flex gap-0.5 text-gold">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} className="h-3.5 w-3.5 fill-gold" />
                ))}
              </div>
              <p className="mt-5 text-foreground/90 leading-relaxed">"{t.quote}"</p>
              <div className="mt-7 pt-5 border-t border-border">
                <div className="font-display text-lg">{t.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {t.city} · {t.cond} · {t.months} mo
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
