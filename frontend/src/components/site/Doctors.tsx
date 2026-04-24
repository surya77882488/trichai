import { useState } from "react";
import { Star, Check } from "lucide-react";
import doc1 from "@/assets/doc-1.jpg";
import doc2 from "@/assets/doc-2.jpg";
import doc3 from "@/assets/doc-3.jpg";
import { SectionTitle } from "./SectionTitle";

const doctors = [
  { id: "1", name: "Dr. Aditi Verma", spec: "Trichology · MD Dermatology", years: 12, rating: 4.9, slots: ["10:30 AM", "12:00 PM", "3:30 PM", "6:00 PM"], img: doc1 },
  { id: "2", name: "Dr. Marcus Hale", spec: "Hair Transplant Specialist", years: 18, rating: 4.8, slots: ["9:00 AM", "1:00 PM", "4:00 PM"], img: doc2 },
  { id: "3", name: "Dr. Sara Patel", spec: "Pediatric & Hormonal Hair", years: 9, rating: 5.0, slots: ["11:00 AM", "2:30 PM", "5:00 PM", "7:00 PM"], img: doc3 },
];

const perks = [
  "Same-day video booking, no waiting",
  "Doctor pre-reads your AI scalp report",
  "Digital prescription delivered in 1 hour",
];

export function Doctors() {
  const [picked, setPicked] = useState<Record<string, string>>({});

  return (
    <section id="doctors" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="Dermatologist Connect"
          title={<>Real doctors, <span className="gold-text">already briefed</span></>}
          desc="Skip the small talk. Our trichologists open every consult with your scan in hand."
        />

        <div className="mt-12 grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-5">
            {doctors.map((d) => (
              <div key={d.id} className="reveal card-luxe rounded-3xl p-6 flex flex-col sm:flex-row gap-6">
                <img
                  src={d.img}
                  alt={d.name}
                  width={512}
                  height={512}
                  loading="lazy"
                  className="h-28 w-28 rounded-2xl object-cover gold-border"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-display text-2xl">{d.name}</h3>
                      <p className="text-sm text-muted-foreground mt-0.5">{d.spec}</p>
                    </div>
                    <div className="flex items-center gap-1 text-gold text-sm">
                      <Star className="h-4 w-4 fill-gold" />
                      <span className="text-foreground">{d.rating}</span>
                      <span className="text-muted-foreground">· {d.years} yrs</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Today's slots</div>
                    <div className="flex flex-wrap gap-2">
                      {d.slots.map((s) => {
                        const sel = picked[d.id] === s;
                        return (
                          <button
                            key={s}
                            onClick={() => setPicked((p) => ({ ...p, [d.id]: s }))}
                            className={`text-xs rounded-full px-4 py-2 transition ${
                              sel
                                ? "bg-gold text-primary-foreground"
                                : "gold-border hover:bg-surface"
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="reveal card-luxe rounded-3xl p-7 lg:sticky lg:top-28">
            <h4 className="font-display text-2xl">Why TrichAI consults are different</h4>
            <ul className="mt-6 space-y-4">
              {perks.map((p) => (
                <li key={p} className="flex gap-3">
                  <span className="mt-0.5 h-5 w-5 rounded-full bg-gold/20 text-gold flex items-center justify-center flex-shrink-0">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="text-sm text-foreground/90">{p}</span>
                </li>
              ))}
            </ul>
            <button className="mt-7 w-full rounded-full bg-gold py-3 text-sm font-medium text-primary-foreground hover:brightness-110 transition">
              Confirm booking
            </button>
            <p className="mt-3 text-xs text-center text-muted-foreground">Free cancellation up to 1 hour before</p>
          </div>
        </div>
      </div>
    </section>
  );
}
