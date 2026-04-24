import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { ShoppingBag, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/products")({
  head: () => ({ meta: [{ title: "Products — TrichAI" }] }),
  component: ProductsPage,
});

function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [scan, setScan] = useState<any>(null);
  const [budget, setBudget] = useState<number>(2000);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("products").select("*").order("price"),
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("scans").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]).then(([{ data: p }, { data: prof }, { data: s }]) => {
      setProducts(p ?? []);
      setProfile(prof);
      setScan(s);
    });
  }, [user]);

  // Build user condition tag set
  const userTags = useMemo(() => {
    const tags = new Set<string>();
    (profile?.hair_concerns ?? []).forEach((c: string) => tags.add(c));
    if (scan?.hair_density < 60) tags.add("thinning");
    if (scan?.hair_density < 55) tags.add("density");
    if (scan?.scalp_health < 65) tags.add("scalp");
    if (profile?.gender === "female") tags.add("women");
    if ((scan?.root_causes ?? []).length) {
      for (const c of scan.root_causes) {
        const l = (c.label || "").toLowerCase();
        if (l.includes("dht")) tags.add("dht");
        if (l.includes("nutrition") || l.includes("deficiency")) tags.add("deficiency");
        if (l.includes("hormonal")) tags.add("hormonal");
        if (l.includes("stress")) tags.add("stress");
        if (l.includes("scalp")) tags.add("scalp");
      }
    }
    if (tags.size === 0) tags.add("density");
    return tags;
  }, [profile, scan]);

  const ranked = useMemo(() => {
    return products
      .map((p) => {
        const matches = (p.condition_tags ?? []).filter((t: string) => userTags.has(t)).length;
        return { ...p, matches };
      })
      .filter((p) => p.price <= budget)
      .sort((a, b) => b.matches - a.matches || a.price - b.price);
  }, [products, userTags, budget]);

  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">Unbiased Product Matching</div>
        <h1 className="font-display text-4xl mt-2">Picked for your scalp.</h1>
        <p className="text-muted-foreground mt-2 text-sm">Matched against your scan + profile, ranked by fit and budget.</p>
      </header>

      <div className="card-luxe rounded-2xl p-5 flex items-center gap-5 flex-wrap">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">Budget cap</div>
        <input
          type="range" min={300} max={3000} step={100}
          value={budget} onChange={(e) => setBudget(Number(e.target.value))}
          className="flex-1 min-w-[200px] accent-[oklch(0.745_0.118_85)]"
        />
        <div className="font-display text-xl gold-text">₹{budget}</div>
      </div>

      <div className="text-xs text-muted-foreground">
        Matching tags: {Array.from(userTags).map((t) => <span key={t} className="inline-block mr-1.5 mb-1.5 rounded-full gold-border px-2 py-0.5 text-[10px] uppercase tracking-wider">{t}</span>)}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {ranked.map((p) => (
          <div key={p.id} className="card-luxe rounded-2xl p-5 flex flex-col">
            <div className="flex items-start justify-between">
              <ShoppingBag className="h-5 w-5 text-gold" />
              {p.matches > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal/15 text-teal text-[10px] uppercase tracking-wider px-2 py-0.5">
                  <Sparkles className="h-3 w-3" /> {p.matches} match{p.matches > 1 ? "es" : ""}
                </span>
              )}
            </div>
            <div className="mt-4 font-display text-lg">{p.name}</div>
            <div className="text-xs text-muted-foreground">{p.brand} · {p.category}</div>
            <p className="mt-3 text-sm text-muted-foreground flex-1">{p.description}</p>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display text-2xl gold-text">₹{p.price}</span>
              <div className="flex flex-wrap gap-1 justify-end">
                {(p.condition_tags ?? []).slice(0, 3).map((t: string) => (
                  <span key={t} className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${userTags.has(t) ? "bg-gold/20 text-gold" : "bg-surface text-muted-foreground"}`}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
        {ranked.length === 0 && <div className="text-sm text-muted-foreground">No products under that budget.</div>}
      </div>
    </div>
  );
}
