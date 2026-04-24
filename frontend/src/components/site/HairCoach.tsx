import { useEffect, useRef, useState } from "react";
import { Send, Bot, User, Sparkles, Clock, Shield, MessageCircle } from "lucide-react";
import { SectionTitle } from "./SectionTitle";

type Msg = { role: "ai" | "me"; text: string };

const seed: Msg[] = [
  { role: "ai", text: "Hi Aanya — I reviewed your scan from Tuesday. Density is at 78% (up 4% MoM). 🎉" },
  { role: "me", text: "That's good, right? But I'm still seeing fall in the front." },
  { role: "ai", text: "Yes — frontline DHT activity is elevated. Let's add rosemary serum nightly and shift your iron-rich meal to breakfast." },
];

const replies = [
  "Got it — based on your scan, I'd recommend increasing scalp massage to 5 minutes daily.",
  "Your follicle activity is responding well. Stay consistent and we'll re-scan in 2 weeks.",
  "Try splitting your protein across three meals. Hair repair peaks during sleep.",
  "I've added a personalized vitamin set to your dashboard. Want me to schedule reminders?",
];

const benefits = [
  { i: Sparkles, t: "Trained on your scans", d: "Every reply references your real follicle data — not generic advice." },
  { i: Clock, t: "Available 24 / 7", d: "Late-night routine question? Answers in under three seconds." },
  { i: Shield, t: "Dermatologist-reviewed", d: "Our model is audited monthly by a panel of 12 trichologists." },
  { i: MessageCircle, t: "Remembers everything", d: "Your goals, allergies, and progress — kept private and contextual." },
];

export function HairCoach() {
  const [msgs, setMsgs] = useState<Msg[]>(seed);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setMsgs((m) => [...m, { role: "me", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { role: "ai", text: replies[Math.floor(Math.random() * replies.length)] }]);
    }, 1100);
  };

  return (
    <section id="coach" className="relative py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionTitle
          eyebrow="AI Hair Coach"
          title={<>A trichologist <span className="gold-text">in your pocket</span></>}
        />

        <div className="mt-16 grid lg:grid-cols-2 gap-10 items-stretch">
          {/* Chat */}
          <div className="reveal card-luxe rounded-3xl p-6 flex flex-col h-[560px]">
            <div className="flex items-center gap-3 pb-4 border-b border-border">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gold to-teal flex items-center justify-center">
                <Bot className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <div className="font-display text-lg">TrichAI Coach</div>
                <div className="text-xs text-teal flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse" /> Online · responds instantly
                </div>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto py-5 space-y-4 pr-1">
              {msgs.map((m, i) => (
                <div key={i} className={`flex gap-3 ${m.role === "me" ? "justify-end" : ""}`}>
                  {m.role === "ai" && (
                    <div className="h-8 w-8 rounded-full bg-surface gold-border flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-gold" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === "ai"
                        ? "bg-surface-elevated text-foreground rounded-tl-sm"
                        : "bg-gold text-primary-foreground rounded-tr-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === "me" && (
                    <div className="h-8 w-8 rounded-full bg-surface flex items-center justify-center flex-shrink-0">
                      <User className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}
              {typing && (
                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-surface gold-border flex items-center justify-center">
                    <Bot className="h-4 w-4 text-gold" />
                  </div>
                  <div className="bg-surface-elevated rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        className="h-2 w-2 rounded-full bg-gold/70 animate-bounce"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-border">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Ask anything about your hair…"
                className="flex-1 bg-surface rounded-full px-5 py-3 text-sm outline-none border border-transparent focus:border-gold/40 transition"
              />
              <button
                onClick={send}
                className="h-11 w-11 rounded-full bg-gold flex items-center justify-center text-primary-foreground hover:brightness-110 transition"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Benefits */}
          <div className="reveal flex flex-col gap-5">
            {benefits.map((b) => {
              const Icon = b.i;
              return (
                <div key={b.t} className="card-luxe rounded-2xl p-6 flex gap-5">
                  <div className="h-12 w-12 rounded-xl bg-background/50 gold-border flex items-center justify-center text-gold flex-shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-xl">{b.t}</h4>
                    <p className="mt-1.5 text-muted-foreground text-sm leading-relaxed">{b.d}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
