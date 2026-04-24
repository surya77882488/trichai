import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Sun, Moon, Star, Flame, Check } from "lucide-react";

export const Route = createFileRoute("/app/checklist")({
  head: () => ({ meta: [{ title: "Daily Ritual — TrichAI" }] }),
  component: ChecklistPage,
});

const sections = [
  { key: "morning", title: "Morning", icon: Sun, items: [
    { key: "vitamins", label: "Take biotin + iron vitamins" },
    { key: "protein-breakfast", label: "Protein-rich breakfast (eggs / paneer)" },
    { key: "scalp-massage", label: "5-min scalp massage with rosemary oil" },
  ]},
  { key: "evening", title: "Evening", icon: Star, items: [
    { key: "green-tea", label: "Sip green tea (DHT blocker)" },
    { key: "growth-serum", label: "Apply growth serum to thinning zones" },
    { key: "hydration", label: "Hydration check — 2L done?" },
  ]},
  { key: "night", title: "Night", icon: Moon, items: [
    { key: "breathing", label: "4-7-8 breathing for cortisol" },
    { key: "silk-pillow", label: "Silk pillow swap" },
    { key: "log-mood", label: "Log mood + sleep" },
  ]},
] as const;

const today = () => new Date().toISOString().slice(0, 10);

function ChecklistPage() {
  const { user } = useAuth();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  const total = sections.reduce((n, s) => n + s.items.length, 0);
  const completed = Object.values(done).filter(Boolean).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: cs }, { data: prof }] = await Promise.all([
        supabase.from("checklist_completions").select("item_key").eq("user_id", user.id).eq("completed_date", today()),
        supabase.from("profiles").select("streak_count, last_check_date").eq("id", user.id).single(),
      ]);
      const map: Record<string, boolean> = {};
      (cs ?? []).forEach((r) => { map[r.item_key] = true; });
      setDone(map);

      // Streak reset/init logic on visit
      if (prof) {
        const last = prof.last_check_date as string | null;
        const t = today();
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        if (!last || (last !== t && last !== yesterday)) {
          // missed → reset
          await supabase.from("profiles").update({ streak_count: 0 }).eq("id", user.id);
          setStreak(0);
        } else {
          setStreak(prof.streak_count ?? 0);
        }
      }
      setLoading(false);
    })();
  }, [user]);

  const toggle = async (sectionKey: string, itemKey: string) => {
    if (!user) return;
    const isDone = !!done[itemKey];
    setDone((d) => ({ ...d, [itemKey]: !isDone }));

    if (isDone) {
      await supabase.from("checklist_completions")
        .delete()
        .eq("user_id", user.id)
        .eq("item_key", itemKey)
        .eq("completed_date", today());
    } else {
      await supabase.from("checklist_completions").insert({
        user_id: user.id, item_key: itemKey, section: sectionKey, completed_date: today(),
      });

      // If just hit 100%, increment streak (once per day)
      const newCompleted = completed + 1;
      if (newCompleted === total) {
        const { data: prof } = await supabase.from("profiles").select("streak_count, last_check_date").eq("id", user.id).single();
        const t = today();
        if (prof?.last_check_date !== t) {
          const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
          const next = prof?.last_check_date === yesterday ? (prof.streak_count ?? 0) + 1 : 1;
          await supabase.from("profiles").update({ streak_count: next, last_check_date: t }).eq("id", user.id);
          setStreak(next);
        }
      }
    }
  };

  if (loading) return <div className="text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">Daily Ritual</div>
        <h1 className="font-display text-4xl mt-2">Small acts. Compounded growth.</h1>
      </header>

      <div className="card-luxe rounded-3xl p-7">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Today's progress</div>
            <div className="font-display text-3xl mt-1">
              {completed} <span className="text-muted-foreground/60">/ {total}</span>
              <span className="ml-3 gold-text text-2xl">{pct}%</span>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full gold-border px-4 py-2">
            <Flame className="h-4 w-4 text-gold" />
            <span className="text-sm">{streak}-day streak</span>
          </div>
        </div>
        <div className="mt-5 h-2 rounded-full bg-secondary overflow-hidden">
          <div className="h-full bg-gradient-to-r from-gold via-gold-soft to-teal transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>

        <div className="mt-9 grid md:grid-cols-3 gap-8">
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.key}>
                <div className="flex items-center gap-2 mb-4 text-gold">
                  <Icon className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-[0.2em]">{s.title}</span>
                </div>
                <ul className="space-y-3">
                  {s.items.map((it) => {
                    const isDone = !!done[it.key];
                    return (
                      <li key={it.key}>
                        <button onClick={() => toggle(s.key, it.key)} className="w-full flex items-start gap-3 text-left group">
                          <span className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center flex-shrink-0 transition ${isDone ? "bg-gold border-gold" : "border-border group-hover:border-gold/60"}`}>
                            {isDone && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
                          </span>
                          <span className={`text-sm leading-snug transition ${isDone ? "line-through text-muted-foreground/60" : "text-foreground/90"}`}>
                            {it.label}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
