import { Sparkles, Instagram, Twitter, Youtube, Linkedin } from "lucide-react";

const cols = [
  { t: "Platform", l: ["AI Scalp Scan", "Hair Coach", "Daily Checklist", "Progress Tracker"] },
  { t: "Consult", l: ["Dermatologists", "Diet Plans", "Product Match", "Prescriptions"] },
  { t: "Company", l: ["About", "Science", "Press", "Careers"] },
];

export function Footer() {
  return (
    <footer className="relative border-t border-border/60 mt-12">
      <div className="mx-auto max-w-7xl px-6 py-16 grid lg:grid-cols-5 gap-12">
        <div className="lg:col-span-2">
          <a href="#top" className="flex items-center gap-2">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full gold-border">
              <Sparkles className="h-4 w-4 text-gold" />
            </span>
            <span className="font-display text-2xl">
              Trich<span className="gold-text">AI</span>
            </span>
          </a>
          <p className="mt-5 text-sm text-muted-foreground max-w-sm leading-relaxed">
            The luxury AI hair clinic. Scan, understand, recover — backed by 120+ board-certified
            dermatologists.
          </p>
          <div className="mt-6 flex gap-3">
            {[Instagram, Twitter, Youtube, Linkedin].map((I, i) => (
              <a
                key={i}
                href="#"
                aria-label="social"
                className="h-9 w-9 rounded-full gold-border flex items-center justify-center text-muted-foreground hover:text-gold transition"
              >
                <I className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {cols.map((c) => (
          <div key={c.t}>
            <div className="text-xs uppercase tracking-[0.25em] text-gold mb-5">{c.t}</div>
            <ul className="space-y-3 text-sm">
              {c.l.map((it) => (
                <li key={it}>
                  <a href="#" className="text-muted-foreground hover:text-foreground transition">
                    {it}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto max-w-7xl px-6 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} TrichAI · Crafted for healthier hair</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Science</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
