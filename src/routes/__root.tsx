import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { api, clearSession, getStoredUser, type AppUser } from "@/lib/api";
import { NotificationsBell } from "@/components/NotificationsBell";
import { Toaster } from "@/components/ui/sonner";
import { ShieldCheck, LogOut, Award, User, Languages, Sun, Moon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <p className="mt-4 text-muted-foreground">
          The requested page or verified scheme was not found.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-95"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-center">
      <div className="max-w-md">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-4">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">System Notice</h1>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{error.message}</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-95 transition"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "SchemeGuard - Citizen Welfare Discovery & Fraud Protection" },
      {
        name: "description",
        content:
          "Authoritative citizen welfare discovery, policy-as-code eligibility verification, and explainable cyber fraud intelligence.",
      },
      { property: "og:title", content: "SchemeGuard - Citizen Welfare & Fraud Protection" },
      {
        property: "og:description",
        content:
          "Discover genuine government welfare schemes, verify trust, and stay protected from scams.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap";

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <link
          rel="stylesheet"
          href={GOOGLE_FONTS_URL}
          media="print"
          onLoad={(e) => {
            e.currentTarget.media = "all";
          }}
        />
        <noscript>
          <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
        </noscript>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Header() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [lang, setLang] = useState<"EN" | "HI">("EN");
  const [isDark, setIsDark] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
    const savedLang = window.localStorage.getItem("schemeguard_lang") as "EN" | "HI" | null;
    if (savedLang) setLang(savedLang);

    const savedTheme = window.localStorage.getItem("schemeguard_theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
    }

    let mounted = true;
    const sync = () => {
      const stored = getStoredUser();
      setUser(stored);
      if (stored) {
        api
          .me()
          .then(({ user }) => {
            if (mounted) setUser(user);
          })
          .catch(() => {
            if (mounted) setUser(null);
          });
      }
      router.invalidate();
    };

    sync();
    window.addEventListener("schemeguard-auth", sync);
    return () => {
      mounted = false;
      window.removeEventListener("schemeguard-auth", sync);
    };
  }, [router]);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      window.localStorage.setItem("schemeguard_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      window.localStorage.setItem("schemeguard_theme", "light");
    }
  }

  function toggleLang() {
    const next = lang === "EN" ? "HI" : "EN";
    setLang(next);
    window.localStorage.setItem("schemeguard_lang", next);
    window.dispatchEvent(new Event("schemeguard-lang"));
  }

  function signOut() {
    clearSession();
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
        {/* Brand identity */}
        <Link
          to="/"
          className="flex items-center gap-2.5 font-bold tracking-tight text-foreground group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground shadow-sm transition group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-base font-bold leading-none">SchemeGuard</span>
            <span className="text-[10px] text-muted-foreground font-medium hidden sm:inline">
              Citizen Protection & Welfare Discovery
            </span>
          </div>
        </Link>

        {/* Right side controls */}
        <div className="flex items-center gap-2">
          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/80 bg-background/50 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            aria-label="Toggle dark mode"
          >
            {isMounted && isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Language Toggle */}
          <button
            onClick={toggleLang}
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-background/50 px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            aria-label="Toggle language English or Hindi"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === "EN" ? "हिंदी" : "English"}</span>
          </button>

          {/* Hydration-safe Auth Controls */}
          {isMounted && user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/passport"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-primary/10 border border-primary/20 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15 transition"
              >
                <Award className="h-3.5 w-3.5" />
                Scheme Passport
              </Link>

              <NotificationsBell />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary text-xs font-bold ring-offset-background transition hover:ring-2 hover:ring-ring focus-visible:outline-none"
                    aria-label="Open user menu"
                  >
                    {(user.full_name?.[0] || user.email[0] || "U").toUpperCase()}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5">
                  <DropdownMenuLabel className="font-normal px-2 py-1.5">
                    <p className="text-sm font-semibold truncate text-foreground">
                      {user.full_name || "Citizen"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    <span className="mt-1 inline-block rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary-foreground">
                      {user.role}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      to="/passport"
                      className="flex items-center gap-2 cursor-pointer rounded-lg text-xs font-medium"
                    >
                      <Award className="h-4 w-4 text-primary" />
                      Citizen Scheme Passport
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 cursor-pointer rounded-lg text-xs font-medium"
                    >
                      <User className="h-4 w-4 text-muted-foreground" />
                      Citizen Demographics
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={signOut}
                    className="flex items-center gap-2 cursor-pointer rounded-lg text-xs font-medium text-destructive focus:bg-destructive/10 focus:text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : isMounted ? (
            <Link
              to="/auth"
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-95 transition"
            >
              Sign In
            </Link>
          ) : (
            <div className="h-9 w-20 rounded-xl bg-muted/60 animate-pulse" />
          )}
        </div>
      </div>
    </header>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header />
        <div className="flex-1">
          <Outlet />
        </div>
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}
