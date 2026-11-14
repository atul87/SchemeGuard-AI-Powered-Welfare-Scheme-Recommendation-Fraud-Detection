import { createFileRoute, Outlet, useNavigate, Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api, getToken, type AppUser } from "@/lib/api";
import {
  LayoutDashboard,
  Award,
  FileText,
  ShieldAlert,
  MessageSquare,
  Flag,
  User,
  Settings,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

const DISCOVERY_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/passport", label: "Scheme Passport", icon: Award, highlight: true },
  { to: "/schemes", label: "Scheme Catalog", icon: FileText },
  { to: "/chat", label: "Welfare Assistant", icon: MessageSquare },
];

const PROTECTION_ITEMS = [
  { to: "/fraud", label: "Fraud Scanner", icon: ShieldAlert },
  { to: "/report", label: "Report Scam", icon: Flag },
];

const ACCOUNT_ITEMS = [{ to: "/profile", label: "Citizen Profile", icon: User }];

export const Route = createFileRoute("/_authenticated")({
  component: AuthGate,
});

function AuthGate() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);

  useEffect(() => {
    const checkAuth = () => {
      if (!getToken()) {
        navigate({ to: "/auth", replace: true });
        return false;
      }
      return true;
    };

    if (!checkAuth()) return;

    api
      .me()
      .then(({ user }) => {
        setUser(user);
        setReady(true);
      })
      .catch(() => navigate({ to: "/auth", replace: true }));

    const handleAuthEvent = () => {
      checkAuth();
    };

    window.addEventListener("schemeguard-auth", handleAuthEvent);
    return () => {
      window.removeEventListener("schemeguard-auth", handleAuthEvent);
    };
  }, [navigate]);

  if (!ready)
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-3 border-primary border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground font-medium">Verifying citizen session…</p>
        </div>
      </div>
    );

  return (
    <div className="flex min-h-[calc(100vh-57px)]">
      {/* Desktop Sidebar */}
      <AppSidebar user={user} />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-background/50 pb-20 lg:pb-8">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav />
    </div>
  );
}

function AppSidebar({ user }: { user: AppUser | null }) {
  const location = useLocation();

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-border/80 bg-card/60 backdrop-blur-sm shrink-0 sticky top-[57px] h-[calc(100vh-57px)]">
      {/* Citizen Snapshot */}
      {user && (
        <div className="p-4 border-b border-border/60">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0">
              {(user.full_name?.[0] || user.email[0] || "C").toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate text-foreground">
                {user.full_name || "Citizen User"}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <p className="text-[10px] text-muted-foreground font-medium capitalize truncate">
                  Verified {user.role}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Structured Nav Links */}
      <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
        {/* Welfare Discovery Section */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
            Welfare Discovery
          </p>
          <div className="space-y-0.5">
            {DISCOVERY_ITEMS.map(({ to, label, icon: Icon, highlight }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : highlight
                        ? "text-primary hover:bg-primary/10 font-bold"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? "text-primary-foreground" : highlight ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <span className="truncate">{label}</span>
                  {active && <ChevronRight className="ml-auto h-3 w-3 opacity-70" />}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Protection & Trust Section */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
            Protection & Trust
          </p>
          <div className="space-y-0.5">
            {PROTECTION_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? "text-primary-foreground" : "text-muted-foreground"}`}
                  />
                  <span className="truncate">{label}</span>
                  {active && <ChevronRight className="ml-auto h-3 w-3 opacity-70" />}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Citizen Account Section */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
            Account & Oversight
          </p>
          <div className="space-y-0.5">
            {ACCOUNT_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? "text-primary-foreground" : "text-muted-foreground"}`}
                  />
                  <span className="truncate">{label}</span>
                  {active && <ChevronRight className="ml-auto h-3 w-3 opacity-70" />}
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                  location.pathname === "/admin"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Settings className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate">Admin SIEM Oversight</span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Trust Badge Footer */}
      <div className="p-3 border-t border-border/60 bg-muted/20">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          <span className="leading-tight">Verified Policy-as-Code Engine v2.5</span>
        </div>
      </div>
    </aside>
  );
}

function MobileBottomNav() {
  const location = useLocation();

  const MOBILE_ITEMS = [
    { to: "/dashboard", label: "Discover", icon: LayoutDashboard },
    { to: "/passport", label: "Passport", icon: Award },
    { to: "/fraud", label: "Verify", icon: ShieldAlert },
    { to: "/chat", label: "Assist", icon: MessageSquare },
    { to: "/profile", label: "Profile", icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border/80 px-2 py-1.5 flex justify-around items-center safe-area-bottom">
      {MOBILE_ITEMS.map(({ to, label, icon: Icon }) => {
        const active = location.pathname === to;
        return (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-semibold transition ${
              active ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className={`h-4 w-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
