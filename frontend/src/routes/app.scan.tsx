import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { computeScanScores } from "@/lib/scan-score";
import { Upload, Scan as ScanIcon, Loader2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/scan")({
  head: () => ({ meta: [{ title: "Scalp Scan — TrichAI" }] }),
  component: ScanPage,
});

function ScanPage() {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [result, setResult] = useState<any>(null);
  const [progress, setProgress] = useState({ d: 0, s: 0, f: 0 });
  const [history, setHistory] = useState<any[]>([]);
  const [causes, setCauses] = useState<any[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase.from("scans").select("*").eq("user_id", user.id)
      .order("created_at", { ascending: false }).limit(5)
      .then(({ data }) => setHistory(data ?? []));
  }, [user, phase]);

  const onPick = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setCauses(null);
    setPhase("idle");
  };

  const runScan = async () => {
    if (!file || !user) return;
    setError("");
    setPhase("scanning");
    setProgress({ d: 0, s: 0, f: 0 });

    try {
      const { data: profile } = await supabase.from("profiles").select("age, gender, hair_concerns").eq("id", user.id).single();
      const scores = await computeScanScores(file, profile ?? {});

      // Animate bars while we upload
      animateTo(scores);

      // Upload image
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("scalp-images").upload(path, file, { upsert: false, contentType: file.type });
      if (upErr) throw upErr;

      // Persist scan
      const { data: scan, error: insErr } = await supabase
        .from("scans")
        .insert({
          user_id: user.id,
          image_url: path,
          hair_density: scores.hair_density,
          scalp_health: scores.scalp_health,
          follicle_activity: scores.follicle_activity,
        })
        .select()
        .single();
      if (insErr) throw insErr;

      // Increment scan_count
      const { data: prof } = await supabase.from("profiles").select("scan_count").eq("id", user.id).single();
      await supabase.from("profiles").update({ scan_count: (prof?.scan_count ?? 0) + 1 }).eq("id", user.id);

      // Wait for animation to roughly finish
      await new Promise((r) => setTimeout(r, 1800));

      setResult(scan);
      setPhase("done");

      // Kick off root-cause analysis (non-blocking UI)
      const { data: { session } } = await supabase.auth.getSession();
      fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/root-causes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({ scan_id: scan.id }),
      })
        .then((r) => r.json())
        .then((j) => setCauses(j.causes ?? []))
        .catch(() => setCauses([]));
    } catch (e: any) {
      setError(e?.message ?? "Scan failed");
      setPhase("idle");
    }
  };

  const animateTo = (target: { hair_density: number; scalp_health: number; follicle_activity: number }) => {
    const start = performance.now();
    const dur = 1700;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      setProgress({
        d: Math.round(target.hair_density * ease),
        s: Math.round(target.scalp_health * ease),
        f: Math.round(target.follicle_activity * ease),
      });
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">AI Scalp Scan</div>
        <h1 className="font-display text-4xl mt-2">Read your scalp like a derm.</h1>
        <p className="text-muted-foreground mt-2 text-sm max-w-xl">Upload a clear photo of your scalp or hairline. Our model scores follicle health and stores your scan in your private vault.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-luxe rounded-3xl p-6">
          <label className="block">
            <input type="file" accept="image/*" hidden onChange={(e) => e.target.files && onPick(e.target.files[0])} />
            <div className="aspect-square rounded-2xl border-2 border-dashed border-gold/40 flex items-center justify-center cursor-pointer hover:bg-surface/40 transition relative overflow-hidden">
              {preview ? (
                <>
                  <img src={preview} alt="scalp" className="absolute inset-0 w-full h-full object-cover" />
                  {phase === "scanning" && (
                    <div className="absolute inset-0 bg-background/40 flex items-center justify-center">
                      <div className="text-center">
                        <Loader2 className="h-8 w-8 text-gold animate-spin mx-auto" />
                        <div className="mt-3 text-sm">Analyzing your scalp…</div>
                      </div>
                      <div className="absolute left-0 right-0 h-1 bg-gold/80 animate-[scanline_2s_linear_infinite] top-1/2" style={{ animationName: "none" }} />
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-muted-foreground">
                  <Upload className="h-8 w-8 mx-auto text-gold" />
                  <div className="mt-3 text-sm">Click to upload a scalp photo</div>
                  <div className="text-xs mt-1">JPG / PNG · stays in your private vault</div>
                </div>
              )}
            </div>
          </label>

          <button
            disabled={!file || phase === "scanning"}
            onClick={runScan}
            className="mt-5 w-full rounded-full bg-gold py-3 text-sm font-medium text-primary-foreground hover:brightness-110 transition disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {phase === "scanning" ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing</> : <><ScanIcon className="h-4 w-4" /> Run AI Scan</>}
          </button>
          {error && <div className="mt-3 text-sm text-destructive">{error}</div>}
        </div>

        <div className="card-luxe rounded-3xl p-6">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Live results</div>
          <div className="mt-4 space-y-5">
            <Bar label="Hair Density" value={progress.d} />
            <Bar label="Scalp Health" value={progress.s} />
            <Bar label="Follicle Activity" value={progress.f} />
          </div>

          {phase === "done" && result && (
            <div className="mt-7 border-t border-border/40 pt-5">
              <div className="text-xs uppercase tracking-wider text-gold">Root cause engine</div>
              {causes === null ? (
                <div className="mt-3 text-sm text-muted-foreground inline-flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" /> Analyzing causes…</div>
              ) : causes.length === 0 ? (
                <div className="mt-3 text-sm text-muted-foreground">No notable causes detected.</div>
              ) : (
                <ul className="mt-3 space-y-2">
                  {causes.map((c: any) => (
                    <li key={c.label} className="text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-foreground">{c.label}</span>
                        <span className="text-gold">{Math.round(c.score)}%</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{c.reason}</div>
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/app/coach" className="mt-5 inline-flex items-center gap-2 text-sm text-gold hover:underline">
                <Sparkles className="h-3.5 w-3.5" /> Discuss with AI Coach
              </Link>
            </div>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <section>
          <h2 className="font-display text-2xl">Recent scans</h2>
          <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.map((h) => (
              <div key={h.id} className="card-luxe rounded-2xl p-5">
                <div className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleString()}</div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <div><div className="gold-text font-display text-2xl">{h.hair_density}</div><div className="text-[10px] uppercase tracking-wider text-muted-foreground">Density</div></div>
                  <div><div className="gold-text font-display text-2xl">{h.scalp_health}</div><div className="text-[10px] uppercase tracking-wider text-muted-foreground">Scalp</div></div>
                  <div><div className="gold-text font-display text-2xl">{h.follicle_activity}</div><div className="text-[10px] uppercase tracking-wider text-muted-foreground">Follicle</div></div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1.5">
        <span className="text-muted-foreground">{label}</span>
        <span className="gold-text font-display text-lg">{value}/100</span>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <div className="h-full bg-gradient-to-r from-gold via-gold-soft to-teal transition-all duration-300" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
