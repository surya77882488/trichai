import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

const links = [
  { label: "Scan", href: "#scan" },
  { label: "Coach", href: "#coach" },
  { label: "Doctors", href: "#doctors" },
  { label: "Pricing", href: "#pricing" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "glass py-3" : "py-5 bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2 group">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full gold-border">
            <Sparkles className="h-4 w-4 text-gold" />
          </span>
          <span className="font-display text-xl tracking-tight">
            Trich<span className="gold-text">AI</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-9 text-sm text-muted-foreground">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative hover:text-foreground transition-colors after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-gold after:transition-all hover:after:w-full"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <Link
          to="/login"
          className="hidden md:inline-flex items-center rounded-full bg-gold px-5 py-2 text-sm font-medium text-primary-foreground hover:brightness-110 transition"
        >
          Sign in
        </Link>
      </div>
    </header>
  );
}
