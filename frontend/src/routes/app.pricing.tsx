import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Check } from "lucide-react";

export const Route = createFileRoute("/app/pricing")({
  head: () => ({ meta: [{ title: "Pricing — TrichAI" }] }),
  component: PricingPage,
});

type Tier = { key: string; name: string; price: number; tag: string; featured?: boolean; feats: [string, boolean][] };
const tiers: Tier[] = [
  { key: "starter", name: "Starter", price: 299, tag: "Begin the journey",
    feats: [["Monthly AI scalp scan", true], ["Daily ritual checklist", true], ["Basic diet plan", true],
            ["AI Hair Coach chat", false], ["Dermatologist consults", false], ["Family profiles", false]] },
  { key: "pro", name: "Pro", price: 799, tag: "Most loved", featured: true,
    feats: [["Weekly AI scalp scans", true], ["Daily ritual + reminders", true], ["Personalized diet plan", true],
            ["Unlimited AI Coach", true], ["2 derm consults / mo", true], ["Family profiles", false]] },
  { key: "family", name: "Family", price: 1499, tag: "Up to 4 members",
    feats: [["Unlimited scans for 4", true], ["Daily rituals × 4", true], ["4 personalized diet plans", true],
            ["Unlimited AI Coach", true], ["6 derm consults / mo", true], ["Shared family dashboard", true]] },
];

function PricingPage() {
  const { user } = useAuth();
  const [current, setCurrent] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("current_plan").eq("id", user.id).single()
      .then(({ data }) => setCurrent(data?.current_plan ?? null));
  }, [user]);

  const choose = async (key: string) => {
    if (!user) return;
    setBusy(key);
    await supabase.from("profiles").update({ current_plan: key }).eq("id", user.id);
    setCurrent(key);
    setBusy(null);
  };

  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">Membership</div>
        <h1 className="font-display text-4xl mt-2">A subscription that pays back.</h1>
      </header>

      <div className="grid md:grid-cols-3 gap-6">
        {tiers.map((t) => {
          const isCurrent = current === t.key;
          return (
            <div key={t.key} className={`rounded-3xl p-7 relative ${t.featured ? "bg-gradient-to-b from-surface-elevated to-surface gold-border shadow-glow scale-[1.02]" : "card-luxe"}`}>
              {t.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center rounded-full bg-gold px-4 py-1 text-xs font-medium text-primary-foreground tracking-wider uppercase">
                  {t.tag}
                </div>
              )}
              <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{t.name}</div>
              {!t.featured && <div className="mt-1 text-sm text-gold">{t.tag}</div>}
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-5xl gold-text">₹{t.price}</span>
                <span className="text-muted-foreground text-sm">/ month</span>
              </div>
              <ul className="mt-7 space-y-3">
                {t.feats.map(([f, yes]) => (
                  <li key={f as string} className="flex items-start gap-3 text-sm">
                    <span className={yes ? "text-gold" : "text-muted-foreground/40"}>{yes ? "✦" : "✕"}</span>
                    <span className={yes ? "text-foreground/90" : "text-muted-foreground/50 line-through"}>{f as string}</span>
                  </li>
                ))}
              </ul>
              <button
                disabled={busy !== null || isCurrent}
                onClick={() => choose(t.key)}
                className={`mt-8 w-full rounded-full py-3 text-sm font-medium transition disabled:opacity-60 ${
                  isCurrent ? "bg-teal/20 text-teal border border-teal/40" :
                  t.featured ? "bg-gold text-primary-foreground hover:brightness-110" :
                  "gold-border hover:bg-surface"
                }`}
              >
                {isCurrent ? <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4" /> Current plan</span> :
                 busy === t.key ? "Saving…" : `Choose ${t.name}`}
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Selecting a plan saves it to your profile. Payments are not enabled in this build.
      </p>
    </div>
  );
}
