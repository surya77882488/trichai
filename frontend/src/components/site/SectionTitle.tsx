export function SectionTitle({
  eyebrow,
  title,
  desc,
  align = "center",
}: {
  eyebrow: string;
  title: React.ReactNode;
  desc?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={`reveal max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <div className="text-xs uppercase tracking-[0.3em] text-gold">{eyebrow}</div>
      <h2 className="mt-4 font-display text-4xl md:text-5xl leading-[1.05]">{title}</h2>
      {desc && <p className="mt-5 text-muted-foreground text-lg leading-relaxed">{desc}</p>}
      <div className={`gold-divider mt-8 ${align === "center" ? "mx-auto w-24" : "w-24"}`} />
    </div>
  );
}
