import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Star, Stethoscope, Loader2, Check } from "lucide-react";

export const Route = createFileRoute("/app/doctors")({
  head: () => ({ meta: [{ title: "Dermatologists — TrichAI" }] }),
  component: DoctorsPage,
});

// Build slot times for the next 3 days at 10/12/14/16/18
function generateSlots(): Date[] {
  const out: Date[] = [];
  const hours = [10, 12, 14, 16, 18];
  for (let d = 0; d < 3; d++) {
    for (const h of hours) {
      const dt = new Date();
      dt.setDate(dt.getDate() + d);
      dt.setHours(h, 0, 0, 0);
      out.push(dt);
    }
  }
  return out;
}

function DoctorsPage() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [taken, setTaken] = useState<Record<string, Set<string>>>({});
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const refresh = async () => {
    if (!user) return;
    const [{ data: docs }, { data: ts }, { data: mine }] = await Promise.all([
      supabase.from("doctors").select("*").order("rating", { ascending: false }),
      supabase.from("taken_slots").select("doctor_id, slot_time"),
      supabase.from("bookings").select("*, doctors(name, specialty)").eq("user_id", user.id).eq("status", "confirmed").order("slot_time"),
    ]);
    setDoctors(docs ?? []);
    const map: Record<string, Set<string>> = {};
    (ts ?? []).forEach((t: any) => {
      if (!map[t.doctor_id]) map[t.doctor_id] = new Set();
      map[t.doctor_id].add(new Date(t.slot_time).toISOString());
    });
    setTaken(map);
    setMyBookings(mine ?? []);
  };

  useEffect(() => { refresh(); }, [user]);

  const book = async (doctorId: string, slot: Date) => {
    if (!user) return;
    setError("");
    setBusy(`${doctorId}-${slot.toISOString()}`);
    const { error: e } = await supabase.from("bookings").insert({
      user_id: user.id,
      doctor_id: doctorId,
      slot_time: slot.toISOString(),
    });
    if (e) {
      if (e.code === "23505") setError("That slot was just booked. Try another.");
      else setError(e.message);
    }
    await refresh();
    setBusy(null);
  };

  const slots = generateSlots();

  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">Dermatologist Connect</div>
        <h1 className="font-display text-4xl mt-2">Same-day consults with verified specialists.</h1>
      </header>

      <ul className="text-sm text-muted-foreground grid sm:grid-cols-3 gap-3">
        <li className="card-luxe rounded-xl p-4">✦ Same-day booking</li>
        <li className="card-luxe rounded-xl p-4">✦ Doctor pre-reads your AI scan</li>
        <li className="card-luxe rounded-xl p-4">✦ Digital prescription in 1 hour</li>
      </ul>

      {myBookings.length > 0 && (
        <section>
          <h2 className="font-display text-2xl">Your upcoming consults</h2>
          <div className="mt-3 space-y-2">
            {myBookings.map((b) => (
              <div key={b.id} className="card-luxe rounded-2xl p-4 flex items-center justify-between text-sm">
                <div>
                  <div className="text-foreground">{b.doctors?.name}</div>
                  <div className="text-xs text-muted-foreground">{b.doctors?.specialty}</div>
                </div>
                <div className="text-gold">{new Date(b.slot_time).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {error && <div className="text-sm text-destructive">{error}</div>}

      <div className="space-y-5">
        {doctors.map((d) => (
          <div key={d.id} className="card-luxe rounded-3xl p-6">
            <div className="flex items-start gap-5 flex-wrap">
              <div className="h-14 w-14 rounded-2xl gold-border bg-background/40 flex items-center justify-center text-gold flex-shrink-0">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display text-xl">{d.name}</div>
                <div className="text-xs uppercase tracking-wider text-gold mt-1">{d.specialty}</div>
                <div className="text-sm text-muted-foreground mt-2">{d.bio}</div>
                <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{d.experience_years}+ yrs experience</span>
                  <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-gold text-gold" /> {d.rating}</span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Available slots</div>
              <div className="flex flex-wrap gap-2">
                {slots.map((slot) => {
                  const iso = slot.toISOString();
                  const isTaken = taken[d.id]?.has(iso);
                  const id = `${d.id}-${iso}`;
                  const isBusy = busy === id;
                  const isMine = myBookings.some((b) => b.doctor_id === d.id && new Date(b.slot_time).toISOString() === iso);
                  return (
                    <button
                      key={iso}
                      disabled={isTaken || isBusy}
                      onClick={() => book(d.id, slot)}
                      className={`rounded-full px-3 py-1.5 text-xs transition ${
                        isMine ? "bg-teal/20 text-teal border border-teal/40" :
                        isTaken ? "bg-surface/40 text-muted-foreground/50 line-through cursor-not-allowed" :
                        "gold-border hover:bg-gold hover:text-primary-foreground"
                      }`}
                    >
                      {isMine ? <span className="inline-flex items-center gap-1"><Check className="h-3 w-3" />Booked</span> :
                       isBusy ? <Loader2 className="h-3 w-3 animate-spin inline" /> :
                       slot.toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
