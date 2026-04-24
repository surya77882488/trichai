import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Flame, Scan, MessageSquare, Salad, Stethoscope, TrendingUp, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Dashboard — TrichAI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [latestScan, setLatestScan] = useState<any>(null);
  const [nextBooking, setNextBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: p }, { data: s }, { data: b }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("scans").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("bookings").select("*, doctors(name, specialty)").eq("user_id", user.id).eq("status", "confirmed").gte("slot_time", new Date().toISOString()).order("slot_time").limit(1).maybeSingle(),
      ]);
      setProfile(p); setLatestScan(s); setNextBooking(b);
      setLoading(false);
    })();
  }, [user]);

  if (loading) return <div className="text-muted-foreground">Loading…</div>;

  const planLabel = profile?.current_plan ? profile.current_plan.toUpperCase() : "FREE";

  return (
    <div className="space-y-10">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">Welcome back</div>
        <h1 className="font-display text-4xl mt-2">{profile?.name ?? "There"}</h1>
        <p className="text-muted-foreground mt-2 text-sm">Your hair journey at a glance.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Current Plan" value={planLabel} sub={profile?.current_plan ? "active membership" : "no plan selected"} />
        <StatCard label="Streak" value={`${profile?.streak_count ?? 0} days`} sub="keep it going" icon={<Flame className="h-4 w-4 text-gold" />} />
        <StatCard label="Total Scans" value={String(profile?.scan_count ?? 0)} sub="lifetime" />
        <StatCard label="Last Density" value={latestScan ? `${latestScan.hair_density}%` : "—"} sub={latestScan ? "from last scan" : "scan to begin"} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <ActionCard to="/app/scan" icon={Scan} title="Run a new scalp scan" desc="Upload a photo. Get instant density, scalp & follicle scores." />
        <ActionCard to="/app/coach" icon={MessageSquare} title="Talk to your AI Coach" desc="Personalized trichologist guidance, in plain English." />
        <ActionCard to="/app/diet" icon={Salad} title="Generate a diet plan" desc="One-day Indian meal plan tuned to your scan." />
        <ActionCard to="/app/checklist" icon={Sparkles} title="Today's ritual" desc="Tick off morning, evening & night habits." />
        <ActionCard to="/app/progress" icon={TrendingUp} title="Track progress" desc="See how density & scalp health evolve month over month." />
        <ActionCard to="/app/doctors" icon={Stethoscope} title="Book a dermatologist" desc="Same-day slots with verified specialists." />
      </div>

      {nextBooking && (
        <div className="card-luxe rounded-3xl p-6">
          <div className="text-xs uppercase tracking-wider text-gold">Next consult</div>
          <div className="mt-2 font-display text-xl">{nextBooking.doctors?.name}</div>
          <div className="text-sm text-muted-foreground">{nextBooking.doctors?.specialty} · {new Date(nextBooking.slot_time).toLocaleString()}</div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, icon }: { label: string; value: string; sub: string; icon?: React.ReactNode }) {
  return (
    <div className="card-luxe rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        {icon}
      </div>
      <div className="mt-3 font-display text-3xl gold-text">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
    </div>
  );
}

function ActionCard({ to, icon: Icon, title, desc }: { to: string; icon: any; title: string; desc: string }) {
  return (
    <Link to={to as any} className="card-luxe rounded-2xl p-6 block">
      <Icon className="h-5 w-5 text-gold" />
      <div className="mt-4 font-display text-lg">{title}</div>
      <div className="mt-1 text-sm text-muted-foreground">{desc}</div>
    </Link>
  );
}
