import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Send, Loader2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/coach")({
  head: () => ({ meta: [{ title: "AI Coach — TrichAI" }] }),
  component: CoachPage,
});

interface Msg { id?: string; role: "user" | "assistant"; content: string }

function CoachPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("chat_messages").select("*").eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .then(({ data }) => setMessages((data ?? []).filter((m) => m.role !== "system") as any));
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const send = async () => {
    const text = input.trim();
    if (!text || streaming) return;
    setError("");
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setStreaming(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-coach`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({ message: text }),
      });

      if (resp.status === 429) { setError("Rate limited. Try again shortly."); setStreaming(false); return; }
      if (resp.status === 402) { setError("AI credits exhausted. Add funds in Lovable Cloud."); setStreaming(false); return; }
      if (!resp.ok || !resp.body) { setError("Coach is offline."); setStreaming(false); return; }

      setMessages((m) => [...m, { role: "assistant", content: "" }]);
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let assembled = "";
      let done = false;
      while (!done) {
        const { value, done: d } = await reader.read();
        if (d) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const j = line.slice(6).trim();
          if (j === "[DONE]") { done = true; break; }
          try {
            const p = JSON.parse(j);
            const c = p.choices?.[0]?.delta?.content;
            if (c) {
              assembled += c;
              setMessages((m) => {
                const copy = m.slice();
                copy[copy.length - 1] = { role: "assistant", content: assembled };
                return copy;
              });
            }
          } catch { buf = line + "\n" + buf; break; }
        }
      }
    } catch (e: any) {
      setError(e?.message ?? "Failed");
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold">AI Hair Coach</div>
        <h1 className="font-display text-4xl mt-2">A trichologist. In your pocket.</h1>
      </header>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-luxe rounded-3xl flex flex-col h-[640px]">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && !streaming && (
              <div className="text-center text-muted-foreground text-sm py-20">
                <Sparkles className="h-6 w-6 text-gold mx-auto mb-3" />
                Start a conversation. The coach already knows your scan and profile.
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === "user" ? "bg-gold/15 border border-gold/30" : "bg-surface border border-border/60"
                }`}>{m.content || (streaming && i === messages.length - 1 ? "…" : "")}</div>
              </div>
            ))}
          </div>
          <div className="border-t border-border/40 p-4">
            {error && <div className="text-xs text-destructive mb-2">{error}</div>}
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Ask about your scan, diet, anything…"
                className="flex-1 rounded-full bg-input/60 border border-border px-5 py-3 text-sm focus:outline-none focus:border-gold/60"
                disabled={streaming}
              />
              <button onClick={send} disabled={streaming || !input.trim()} className="rounded-full bg-gold px-5 text-primary-foreground disabled:opacity-50 inline-flex items-center gap-2">
                {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          {[
            { t: "Context aware", d: "Reads your latest scan, profile and ritual streak before replying." },
            { t: "Science backed", d: "Trichology + dermatology lit, distilled into plain English." },
            { t: "Always available", d: "Streaming responses, persisted in your private chat history." },
            { t: "Actionable", d: "Concrete next steps — not generic disclaimers." },
          ].map((b) => (
            <div key={b.t} className="card-luxe rounded-2xl p-5">
              <div className="text-sm font-medium text-foreground">{b.t}</div>
              <div className="text-xs text-muted-foreground mt-1.5">{b.d}</div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
