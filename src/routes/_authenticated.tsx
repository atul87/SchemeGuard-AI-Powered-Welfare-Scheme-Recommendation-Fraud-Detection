import { createFileRoute, Outlet, useNavigate, Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api, getToken, getStoredUser, type AppUser } from "@/lib/api";
import {
  LayoutDashboard,
  FileText,
  ShieldAlert,
  MessageSquare,
  Flag,
  User,
  Settings,
  ChevronRight,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/schemes", label: "Schemes", icon: FileText },
  { to: "/fraud", label: "Fraud Check", icon: ShieldAlert },
  { to: "/chat", label: "Assistant", icon: MessageSquare },
  { to: "/report", label: "Report", icon: Flag },
  { to: "/profile", label: "Profile", icon: User },
];

export const Route = createFileRoute("/_authenticated")({
  component: AuthGate,
});

function AuthGate() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);

  useEffect(() => {
    if (!getToken()) {
      navigate({ to: "/auth", replace: true });
      return;
    }
    api
      .me()
      .then(({ user }) => {
        setUser(user);
        setReady(true);
      })
      .catch(() => navigate({ to: "/auth", replace: true }));
  }, [navigate]);

  if (!ready)
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground font-medium">Loading your dashboard…</p>
        </div>
      </div>
    );

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <AppSidebar user={user} />
      {/* Main content */}
      <main className="flex-1 min-w-0 bg-muted/20">
        <Outlet />
      </main>
    </div>
  );
}

function AppSidebar({ user }: { user: AppUser | null }) {
  const location = useLocation();

  return (
    <aside className="hidden lg:flex w-60 flex-col border-r bg-card/80 backdrop-blur-sm shrink-0 sticky top-16 h-[calc(100vh-64px)]">
      {/* User info */}
      {user && (
        <div className="px-4 py-5 border-b">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
              {(user.email?.[0] ?? "U").toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user.email?.split("@")[0]}</p>
              <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
              {active && <ChevronRight className="ml-auto h-3 w-3 opacity-70" />}
            </Link>
          );
        })}
        {user?.role === "admin" && (
          <Link
            to="/admin"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              location.pathname === "/admin"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" />
            Admin Panel
          </Link>
        )}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t">
        <p className="text-xs text-muted-foreground text-center">
          SchemeGuard &copy; 2025
        </p>
      </div>
    </aside>
  );
}
