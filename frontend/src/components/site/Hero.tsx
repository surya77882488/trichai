import heroImg from "@/assets/hero-hair.jpg";
import { ArrowRight, Star } from "lucide-react";
import { Link } from "@tanstack/react-router";

const stats = [
  { v: "97%", l: "AI Accuracy" },
  { v: "50K+", l: "Scans Analyzed" },
  { v: "120+", l: "Dermatologists" },
  { v: "4.9★", l: "User Rating" },
];

export function Hero() {
  return (
    <section id="top" className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-40"
        style={{
          backgroundImage: `radial-gradient(ellipse at 70% 30%, oklch(0.745 0.118 85 / 0.18), transparent 55%)`,
        }}
      />

      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 reveal">
          <div className="inline-flex items-center gap-2 rounded-full gold-border px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gold">
            <Star className="h-3 w-3 fill-gold text-gold" />
            Backed by Dermatology Science
          </div>

          <h1 className="mt-7 font-display text-5xl md:text-7xl leading-[1.02] tracking-tight">
            Unlock <span className="gold-text">Healthier Hair</span>
            <br />
            With Deep AI Science
          </h1>

          <p className="mt-7 max-w-xl text-lg text-muted-foreground leading-relaxed">
            One scan. A complete picture of your scalp. TrichAI reads your follicles like a
            dermatologist — then builds a luxurious daily ritual to bring your hair back.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/login"
              className="group inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 text-base font-medium text-primary-foreground hover:brightness-110 transition shadow-[0_10px_40px_-10px_oklch(0.745_0.118_85_/_0.6)]"
            >
              Scan My Scalp Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#coach"
              className="inline-flex items-center gap-2 rounded-full px-6 py-4 text-base text-foreground/90 gold-border hover:bg-surface transition"
            >
              Meet your AI coach
            </a>
          </div>

          <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl">
            {stats.map((s) => (
              <div key={s.l} className="border-l border-gold/30 pl-4">
                <div className="font-display text-3xl gold-text">{s.v}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 reveal">
          <div className="relative aspect-square rounded-[2rem] overflow-hidden gold-border">
            <img
              src={heroImg}
              alt="Macro view of healthy lustrous hair"
              width={1280}
              height={1280}
              className="h-full w-full object-cover scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 card-luxe rounded-2xl p-5 backdrop-blur-md bg-background/70">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Your last scan</span>
                <span className="text-teal">+12% density</span>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
                <div className="h-full w-[78%] bg-gradient-to-r from-gold to-teal" />
              </div>
              <div className="mt-2 text-xs text-muted-foreground">Scalp health · 78/100</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
