import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { TrendingUp } from "lucide-react";

export const Route = createFileRoute("/app/progress")({
  head: () => ({ meta: [{ title: "Progress — TrichAI" }] }),
  component: ProgressPage,
});

function ProgressPage() {
  const { user } = useAuth();
  const [scans, setScans] = useState<any[]>([]);
  const [completions, setCompletions] = useState<number>(0);
  const [active, setActive] = useState<"current" | "month1" | "month2">("current");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: s }, { data: c }] = await Promise.all([
        supabase.from("scans").select("*").eq("user_id", user.id).order("created_at", { ascending: true }),
        supabase.from("checklist_completions").select("id", { count: "exact" }).eq("user_id", user.id),
      ]);
      setScans(s ?? []);
      setCompletions((c ?? []).length);
      setLoading(false);
    })();
  }, [user]);

  if (loading) return <div className="text-muted-foreground">Loading…</div>;

  const scanFor = (months: number) => {
    if (scans.length === 0) return null;
    if (months === 0) return scans[scans.length - 1];
    const target = Date.now() - months * 30 * 86400000;
    let best = scans[0];
    let bestDiff = Math.abs(new Date(scans[0].created_at).getTime() - target);
    for (const s of scans) {
      const d = Math.abs(new Date(s.created_at).getTime() - target);
      if (d < bestDiff) { best = s; bestDiff = d; }
    }
    return best;
  };

  const tabs = [
    { key: "current" as const, label: "Current", scan: scanFor(0) },
    { key: "month1" as const, label: "1 month ago", scan: scanFor(1) },
    { key: "month2" as const, label: "2 months ago", scan: scanFor(2) },
  ];
  const current = tabs.find((t) => t.key === active)?.scan;

  // Adherence: completions / (total_items * days_since_first_completion)
  const firstScanDate = scans[0]?.created_at ? new Date(scans[0].created_at) : new Date();
  const daysActive = Math.max(1, Math.ceil((Date.now() - firstScanDate.getTime()) / 86400000));
  const adherence = Math.min(100, Math.round((completions / (9 * daysActive)) * 100));

  const cards = current
    ? [
        { l: "Hair Density", v: `${current.hair_density}%`, sub: scans[0] ? `vs ${scans[0].hair_density}% baseline` : "" },
        { l: "Scalp Health", v: `${current.scalp_health}%`, sub: "current" },
        { l: "Follicle Activity", v: `${current.follicle_activity}%`, sub: "current" },
        { l: "Routine Adherence", v: `${adherence}%`, sub: `${completions} ticks` },
      ]
    : [];

  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">Progress Tracker</div>
        <h1 className="font-display text-4xl mt-2">Watch growth happen.</h1>
      </header>

      {scans.length === 0 ? (
        <div className="card-luxe rounded-3xl p-8 text-sm text-muted-foreground">
          Run your first scalp scan to start tracking progress.
        </div>
      ) : (
        <>
          <div className="flex gap-2 flex-wrap">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setActive(t.key)}
                disabled={!t.scan}
                className={`rounded-full px-5 py-2 text-sm transition disabled:opacity-40 ${
                  active === t.key ? "bg-gold text-primary-foreground" : "gold-border hover:bg-surface"
                }`}
              >{t.label}</button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cards.map((c) => (
              <div key={c.l} className="card-luxe rounded-2xl p-6">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{c.l}</div>
                <div className="mt-3 font-display text-4xl gold-text">{c.v}</div>
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-teal">
                  <TrendingUp className="h-3 w-3" /> {c.sub}
                </div>
              </div>
            ))}
          </div>

          <section>
            <h2 className="font-display text-2xl">All scans</h2>
            <div className="mt-4 card-luxe rounded-2xl divide-y divide-border/30">
              {scans.slice().reverse().map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4 text-sm">
                  <span className="text-muted-foreground">{new Date(s.created_at).toLocaleString()}</span>
                  <span>D <span className="gold-text font-medium">{s.hair_density}</span> · S <span className="gold-text font-medium">{s.scalp_health}</span> · F <span className="gold-text font-medium">{s.follicle_activity}</span></span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
