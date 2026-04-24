import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  LayoutDashboard, Scan, MessageSquare, ListChecks, Salad,
  TrendingUp, Stethoscope, ShoppingBag, CreditCard, LogOut, Sparkles,
} from "lucide-react";

type NavItem = { to: string; label: string; icon: any; exact?: boolean };
const nav: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/scan", label: "Scalp Scan", icon: Scan },
  { to: "/app/coach", label: "AI Coach", icon: MessageSquare },
  { to: "/app/checklist", label: "Daily Ritual", icon: ListChecks },
  { to: "/app/diet", label: "Diet Plans", icon: Salad },
  { to: "/app/progress", label: "Progress", icon: TrendingUp },
  { to: "/app/doctors", label: "Dermatologists", icon: Stethoscope },
  { to: "/app/products", label: "Products", icon: ShoppingBag },
  { to: "/app/pricing", label: "Pricing", icon: CreditCard },
];

export function AppShell() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { location } = useRouterState();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:flex w-64 flex-col border-r border-border/50 bg-surface/40 backdrop-blur-xl sticky top-0 h-screen">
        <Link to="/app" className="flex items-center gap-2 px-6 py-6 border-b border-border/40">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full gold-border">
            <Sparkles className="h-4 w-4 text-gold" />
          </span>
          <span className="font-display text-xl">Trich<span className="gold-text">AI</span></span>
        </Link>
        <nav className="flex-1 px-3 py-5 space-y-1">
          {nav.map((n) => {
            const Icon = n.icon;
            const active = n.exact
              ? location.pathname === n.to
              : location.pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to as any}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? "bg-gold/15 text-foreground border border-gold/30"
                    : "text-muted-foreground hover:bg-surface hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border/40 p-4">
          <div className="text-xs text-muted-foreground truncate mb-2">{user.email}</div>
          <button
            onClick={async () => { await signOut(); navigate({ to: "/" }); }}
            className="w-full flex items-center justify-center gap-2 rounded-full gold-border py-2 text-sm hover:bg-surface transition"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        {/* mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-5 py-4 border-b border-border/40 sticky top-0 z-40 glass">
          <Link to="/app" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-gold" />
            <span className="font-display text-lg">Trich<span className="gold-text">AI</span></span>
          </Link>
          <button
            onClick={async () => { await signOut(); navigate({ to: "/" }); }}
            className="text-xs text-muted-foreground"
          >Sign out</button>
        </div>
        {/* mobile nav scroll */}
        <div className="lg:hidden overflow-x-auto border-b border-border/40">
          <div className="flex gap-1 px-3 py-2 min-w-max">
            {nav.map((n) => {
              const active = n.exact ? location.pathname === n.to : location.pathname.startsWith(n.to);
              return (
                <Link
                  key={n.to}
                  to={n.to as any}
                  className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs ${
                    active ? "bg-gold text-primary-foreground" : "gold-border text-muted-foreground"
                  }`}
                >{n.label}</Link>
              );
            })}
          </div>
        </div>

        <main className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
