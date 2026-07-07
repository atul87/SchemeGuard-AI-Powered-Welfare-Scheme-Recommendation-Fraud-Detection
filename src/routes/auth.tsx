import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api, getToken, setSession } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ShieldCheck, Sparkles, Gauge, Bell, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in - SchemeGuard" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then(() => navigate({ to: "/dashboard", replace: true }))
      .catch(() => undefined);
  }, [navigate]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const session = await api.login({ email, password });
      setSession(session);
      navigate({ to: "/dashboard", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const session = await api.register({ full_name: name, email, password });
      setSession(session);
      toast.success("Account created");
      navigate({ to: "/profile", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-[calc(100vh-64px)] overflow-hidden bg-hero">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-2 lg:py-20">
        {/* Left: brand panel */}
        <div className="hidden flex-col justify-between lg:flex">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Trusted by scheme-seekers
            </div>
            <h2 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight">
              Welcome to <span className="text-gradient">SchemeGuard</span>
            </h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              Personalized welfare recommendations and AI fraud protection - all in one account.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                {
                  icon: Sparkles,
                  t: "Personalized recommendations",
                  d: "Schemes ranked to your profile",
                },
                {
                  icon: Gauge,
                  t: "Explainable trust scores",
                  d: "Know exactly why something is flagged",
                },
                {
                  icon: Bell,
                  t: "Real-time alerts",
                  d: "Notified when new matches or fraud appear",
                },
              ].map((f) => (
                <li key={f.t} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <f.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-semibold">{f.t}</div>
                    <div className="text-sm text-muted-foreground">{f.d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-muted-foreground">
            (c) {new Date().getFullYear()} SchemeGuard
          </p>
        </div>

        {/* Right: form */}
        <div className="flex items-center">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-6 text-center lg:hidden">
              <ShieldCheck className="mx-auto h-8 w-8 text-primary" />
              <h1 className="mt-2 font-display text-2xl font-bold">SchemeGuard</h1>
            </div>
            <div className="glass rounded-2xl p-6 shadow-elegant sm:p-8">
              <Tabs defaultValue="signin">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Sign in</TabsTrigger>
                  <TabsTrigger value="signup">Create account</TabsTrigger>
                </TabsList>
                <TabsContent value="signin">
                  <form onSubmit={signIn} className="mt-6 space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="e1">Email</Label>
                      <Input
                        id="e1"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="p1">Password</Label>
                      <Input
                        id="p1"
                        type="password"
                        placeholder="********"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-primary shadow-elegant"
                    >
                      {loading ? "Signing in..." : "Sign in"}
                    </Button>
                  </form>
                </TabsContent>
                <TabsContent value="signup">
                  <form onSubmit={signUp} className="mt-6 space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="n2">Full name</Label>
                      <Input
                        id="n2"
                        placeholder="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="e2">Email</Label>
                      <Input
                        id="e2"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="p2">Password</Label>
                      <Input
                        id="p2"
                        type="password"
                        placeholder="At least 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-primary shadow-elegant"
                    >
                      {loading ? "Creating..." : "Create account"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                By continuing, you agree to use SchemeGuard responsibly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
