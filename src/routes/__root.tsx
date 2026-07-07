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
import { ShieldCheck } from "lucide-react";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <p className="mt-4 text-muted-foreground">Page not found.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Go home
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
      <div>
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SchemeGuard - AI Welfare Scheme Finder & Fraud Detector" },
      {
        name: "description",
        content:
          "Find real government welfare schemes you qualify for and detect fake schemes and scam messages using AI.",
      },
      { property: "og:title", content: "SchemeGuard - AI Welfare Scheme Finder & Fraud Detector" },
      {
        property: "og:description",
        content: "Personalized scheme recommendations plus AI fraud detection and trust scoring.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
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
  const router = useRouter();

  useEffect(() => {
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

  function signOut() {
    clearSession();
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="h-5 w-5 text-primary" />
          SchemeGuard
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="hover:text-primary [&.active]:text-primary [&.active]:font-medium"
              >
                Dashboard
              </Link>
              <Link
                to="/schemes"
                className="hover:text-primary [&.active]:text-primary [&.active]:font-medium"
              >
                Schemes
              </Link>
              <Link
                to="/chat"
                className="hover:text-primary [&.active]:text-primary [&.active]:font-medium"
              >
                Assistant
              </Link>
              <Link
                to="/fraud"
                className="hover:text-primary [&.active]:text-primary [&.active]:font-medium"
              >
                Fraud Check
              </Link>
              <Link
                to="/report"
                className="hover:text-primary [&.active]:text-primary [&.active]:font-medium"
              >
                Report
              </Link>
              <Link
                to="/profile"
                className="hover:text-primary [&.active]:text-primary [&.active]:font-medium"
              >
                Profile
              </Link>
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="hover:text-primary [&.active]:text-primary [&.active]:font-medium"
                >
                  Admin
                </Link>
              )}
              <NotificationsBell />
              <button onClick={signOut} className="text-muted-foreground hover:text-foreground">
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <Outlet />
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}
