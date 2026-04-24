import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — TrichAI" },
      { name: "description", content: "Sign in to your TrichAI hair health account." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/app" });
  }, [user, loading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${window.location.origin}/app`,
            data: { name },
          },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate({ to: "/app" });
    } catch (e: any) {
      setErr(e?.message ?? "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full gold-border">
            <Sparkles className="h-4 w-4 text-gold" />
          </span>
          <span className="font-display text-2xl">Trich<span className="gold-text">AI</span></span>
        </Link>

        <div className="card-luxe rounded-3xl p-8">
          <h1 className="font-display text-3xl text-center">
            {mode === "signin" ? "Welcome back" : "Begin your ritual"}
          </h1>
          <p className="text-center text-sm text-muted-foreground mt-2">
            {mode === "signin" ? "Sign in to continue your hair journey." : "Create your account in seconds."}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="text-xs uppercase tracking-wider text-muted-foreground">Name</label>
                <input
                  required value={name} onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-input/60 border border-border px-4 py-3 text-sm focus:outline-none focus:border-gold/60"
                />
              </div>
            )}
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Email</label>
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl bg-input/60 border border-border px-4 py-3 text-sm focus:outline-none focus:border-gold/60"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Password</label>
              <input
                type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl bg-input/60 border border-border px-4 py-3 text-sm focus:outline-none focus:border-gold/60"
              />
            </div>
            {err && <div className="text-sm text-destructive">{err}</div>}
            <button
              disabled={busy}
              className="w-full rounded-full bg-gold text-primary-foreground py-3 text-sm font-medium hover:brightness-110 transition disabled:opacity-60"
            >
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>New here?{" "}
                <button onClick={() => setMode("signup")} className="text-gold hover:underline">Create an account</button></>
            ) : (
              <>Have an account?{" "}
                <button onClick={() => setMode("signin")} className="text-gold hover:underline">Sign in</button></>
            )}
          </div>
        </div>

        <Link to="/" className="block mt-6 text-center text-xs text-muted-foreground hover:text-foreground">
          ← Back to home
        </Link>
      </div>
    </main>
  );
}
