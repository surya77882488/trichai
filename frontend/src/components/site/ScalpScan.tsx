import { useEffect, useRef, useState } from "react";
import { Upload, Camera, Sparkles, Activity } from "lucide-react";
import scalpImg from "@/assets/scalp-scan.jpg";
import { SectionTitle } from "./SectionTitle";

const metrics = [
  { label: "Hair Density", target: 78, color: "from-gold to-gold-soft" },
  { label: "Scalp Health", target: 84, color: "from-teal to-gold" },
  { label: "Follicle Activity", target: 71, color: "from-gold-soft to-teal" },
];

export function ScalpScan() {
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState([0, 0, 0]);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const runScan = (img?: string) => {
    setPreview(img ?? scalpImg);
    setScanning(true);
    setDone(false);
    setProgress([0, 0, 0]);
    metrics.forEach((m, i) => {
      let v = 0;
      const id = setInterval(() => {
        v += 2;
        setProgress((p) => {
          const np = [...p];
          np[i] = Math.min(v, m.target);
          return np;
        });
        if (v >= m.target) {
          clearInterval(id);
          if (i === metrics.length - 1) {
            setTimeout(() => {
              setScanning(false);
              setDone(true);
            }, 400);
          }
        }
      }, 30 + i * 10);
    });
  };

  const onFile = (f: File | null) => {
    if (!f) return;
    const url = URL.createObjectURL(f);
    runScan(url);
  };

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <section id="scan" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="AI Scalp Scan"
          title={<>One photo. <span className="gold-text">Three deep insights.</span></>}
          desc="Snap a top-down photo of your scalp. Our convolutional model studies follicle count, scalp redness, and growth stage in seconds."
        />

        <div className="mt-16 grid lg:grid-cols-2 gap-10">
          {/* Upload / preview */}
          <div className="reveal card-luxe rounded-3xl p-6">
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                onFile(e.dataTransfer.files?.[0] ?? null);
              }}
              className="relative aspect-square rounded-2xl overflow-hidden border border-dashed border-gold/30 cursor-pointer group bg-background/50"
            >
              {preview ? (
                <>
                  <img src={preview} alt="Scalp" className="h-full w-full object-cover" />
                  {scanning && (
                    <>
                      <div className="absolute inset-0 bg-background/40" />
                      <div className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent shadow-[0_0_24px_4px_oklch(0.745_0.118_85_/_0.6)] animate-[scan_2s_linear_infinite]" style={{ top: 0 }} />
                      <style>{`@keyframes scan{0%{top:0}50%{top:100%}100%{top:0}}`}</style>
                      <div className="absolute inset-6 border border-gold/40 rounded-xl">
                        <span className="absolute -top-2 -left-2 h-3 w-3 border-t-2 border-l-2 border-gold" />
                        <span className="absolute -top-2 -right-2 h-3 w-3 border-t-2 border-r-2 border-gold" />
                        <span className="absolute -bottom-2 -left-2 h-3 w-3 border-b-2 border-l-2 border-gold" />
                        <span className="absolute -bottom-2 -right-2 h-3 w-3 border-b-2 border-r-2 border-gold" />
                      </div>
                    </>
                  )}
                  {done && (
                    <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-background/80 backdrop-blur px-3 py-1 text-xs text-teal">
                      <Sparkles className="h-3 w-3" /> Analysis complete
                    </div>
                  )}
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 group-hover:bg-surface/30 transition">
                  <div className="h-16 w-16 rounded-full gold-border flex items-center justify-center mb-5">
                    <Upload className="h-6 w-6 text-gold" />
                  </div>
                  <p className="font-display text-2xl">Drop your scalp photo</p>
                  <p className="mt-2 text-sm text-muted-foreground">PNG or JPG · Top-down view works best</p>
                  <div className="mt-6 inline-flex gap-3">
                    <span className="rounded-full bg-gold px-4 py-2 text-xs font-medium text-primary-foreground">Choose file</span>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); runScan(); }}
                      className="rounded-full px-4 py-2 text-xs gold-border"
                    >
                      Try a demo scan
                    </button>
                  </div>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => onFile(e.target.files?.[0] ?? null)}
              />
            </div>
          </div>

          {/* Metrics */}
          <div className="reveal flex flex-col justify-between gap-8">
            <div className="space-y-7">
              {metrics.map((m, i) => (
                <div key={m.label}>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-sm uppercase tracking-wider text-muted-foreground">{m.label}</span>
                    <span className="font-display text-2xl gold-text">{progress[i]}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${m.color} transition-all duration-300`}
                      style={{ width: `${progress[i]}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-3 gap-4 pt-6">
              {[
                { i: <Camera className="h-5 w-5" />, t: "Capture", d: "Top-down photo" },
                { i: <Activity className="h-5 w-5" />, t: "Analyze", d: "Deep CNN model" },
                { i: <Sparkles className="h-5 w-5" />, t: "Plan", d: "Custom routine" },
              ].map((s, idx) => (
                <div key={s.t} className="card-luxe rounded-2xl p-5">
                  <div className="flex items-center justify-between text-gold mb-3">
                    {s.i}
                    <span className="font-display text-xl text-muted-foreground/60">0{idx + 1}</span>
                  </div>
                  <div className="font-display text-lg">{s.t}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
