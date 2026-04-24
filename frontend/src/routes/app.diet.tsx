import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, Salad } from "lucide-react";

export const Route = createFileRoute("/app/diet")({
  head: () => ({ meta: [{ title: "Diet Plans — TrichAI" }] }),
  component: DietPage,
});

const TYPES = [
  { key: "iron-deficiency", label: "Iron Deficiency", tag: "Anemia-driven shedding" },
  { key: "protein-biotin", label: "Protein + Biotin", tag: "Brittle, slow growth" },
  { key: "dht-blocker", label: "DHT Blocker", tag: "Hereditary hairline" },
  { key: "hormonal-balance", label: "Hormonal Balance", tag: "PCOS / postpartum" },
];

function DietPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase.from("diet_plans").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setPlans(data ?? []));
  }, [user]);

  const generate = async (planType: string) => {
    setBusy(planType); setError("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/diet-plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({ plan_type: planType }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Failed");
      setPlans((p) => [j.plan, ...p]);
    } catch (e: any) {
      setError(e?.message ?? "Failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">Diet Plan Generator</div>
        <h1 className="font-display text-4xl mt-2">Eat for your follicles.</h1>
        <p className="text-muted-foreground mt-2 text-sm max-w-xl">AI-tuned, budget-friendly Indian meal plans, generated on demand from your scan + profile.</p>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TYPES.map((t) => (
          <button
            key={t.key}
            onClick={() => generate(t.key)}
            disabled={busy !== null}
            className="card-luxe rounded-2xl p-5 text-left disabled:opacity-60"
          >
            <Salad className="h-5 w-5 text-gold" />
            <div className="mt-3 font-display text-lg">{t.label}</div>
            <div className="text-xs text-muted-foreground mt-1">{t.tag}</div>
            <div className="mt-4 inline-flex items-center gap-2 text-xs text-gold">
              {busy === t.key ? <><Loader2 className="h-3 w-3 animate-spin" /> Generating…</> : "Generate plan →"}
            </div>
          </button>
        ))}
      </div>

      {error && <div className="text-sm text-destructive">{error}</div>}

      <section>
        <h2 className="font-display text-2xl">Your plans</h2>
        {plans.length === 0 ? (
          <div className="mt-3 text-sm text-muted-foreground">No plans yet — generate one above.</div>
        ) : (
          <div className="mt-4 grid md:grid-cols-2 gap-5">
            {plans.map((p) => (
              <div key={p.id} className="card-luxe rounded-3xl p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-gold">{p.plan_type.replace("-", " ")}</div>
                    <div className="font-display text-xl mt-1">{new Date(p.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  {[["Breakfast", p.breakfast], ["Lunch", p.lunch], ["Snack", p.snack], ["Dinner", p.dinner]].map(([slot, meal]) => (
                    <div key={slot as string} className="flex items-baseline gap-3 border-b border-border/40 pb-2 last:border-0">
                      <span className="text-xs uppercase tracking-wider text-muted-foreground w-20 flex-shrink-0">{slot}</span>
                      <span className="text-sm text-foreground/90">{meal}</span>
                    </div>
                  ))}
                </div>
                {p.notes && <div className="mt-4 text-xs text-muted-foreground italic">{p.notes}</div>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
