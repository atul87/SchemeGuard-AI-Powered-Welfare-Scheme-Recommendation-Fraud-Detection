import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api, getToken, setSession } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  ShieldCheck,
  Award,
  ShieldAlert,
  FileCheck2,
  ArrowLeft,
  Eye,
  EyeOff,
  UserCheck,
  Lock,
} from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Citizen Sign In - SchemeGuard" }] }),
  component: AuthPage,
});

const DEMO_UI_ENABLED =
  import.meta.env.VITE_ENABLE_DEMO === "true" ||
  (!import.meta.env.PROD && import.meta.env.VITE_ENABLE_DEMO !== "false");

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      toast.success("Account created successfully!");
      navigate({ to: "/profile", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(userEmail: string, userPass: string) {
    setEmail(userEmail);
    setPassword(userPass);
    toast.info(`Filled credentials for ${userEmail}`);
  }

  return (
    <main className="min-h-[calc(100vh-57px)] bg-muted/20 flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-4xl grid gap-8 lg:grid-cols-2 items-center">
        {/* Left: Sovereign Brand Presentation */}
        <div className="hidden lg:flex flex-col justify-between space-y-8 p-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Platform Overview
          </Link>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Sovereign Citizen Welfare Protection
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground leading-tight">
              Access Your Sovereign Welfare Benefits
            </h1>

            <p className="text-sm text-muted-foreground leading-relaxed">
              Authenticate securely to generate your Citizen Scheme Passport, verify statutory
              entitlements with Policy-as-Code, and screen for cyber welfare fraud.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 rounded-xl border bg-card/60 p-3">
                <Award className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-foreground">Signature Scheme Passport</p>
                  <p className="text-[11px] text-muted-foreground">
                    Consolidated 3-state qualifications with a deduplicated document checklist.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border bg-card/60 p-3">
                <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-foreground">SSRF-Guarded Fraud Scanner</p>
                  <p className="text-[11px] text-muted-foreground">
                    Real-time detection of Punycode spoofs, fake registration fees, and phishing.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border bg-card/60 p-3">
                <FileCheck2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-foreground">DPDP Act 2025 Compliant</p>
                  <p className="text-[11px] text-muted-foreground">
                    Zero demographic sale, strict data minimization, and statutory right to erasure.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground font-mono">
            SchemeGuard Sovereign Core v2.5
          </p>
        </div>

        {/* Right: Auth Card */}
        <div className="w-full max-w-md mx-auto">
          <div className="rounded-2xl border bg-card p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-1 text-center lg:text-left">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Welcome to SchemeGuard
              </h2>
              <p className="text-xs text-muted-foreground">
                Sign in with your verified credentials or register a new citizen profile.
              </p>
            </div>

            <Tabs defaultValue="signin">
              <TabsList className="grid w-full grid-cols-2 rounded-xl h-10 p-1">
                <TabsTrigger value="signin" className="rounded-lg text-xs font-semibold">
                  Sign In
                </TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg text-xs font-semibold">
                  Register
                </TabsTrigger>
              </TabsList>

              {/* Sign In Tab */}
              <TabsContent value="signin" className="space-y-4 pt-4">
                <form onSubmit={signIn} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Email Address</Label>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="rounded-xl text-xs h-10"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Password</Label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="rounded-xl text-xs h-10 pr-9"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl h-10 text-xs font-bold"
                  >
                    {loading ? "Authenticating…" : "Sign In to Citizen Portal"}
                  </Button>
                </form>

                {/* Demo Accounts Quick-Fill (disabled in production builds by default) */}
                {DEMO_UI_ENABLED && (
                  <div className="pt-3 border-t space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground block text-center lg:text-left">
                      Instant Demo Accounts
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => fillDemo("citizen@schemeguard.test", "citizen123")}
                        className="rounded-xl border bg-muted/30 p-2.5 text-left hover:bg-muted transition-colors flex items-center gap-2 group"
                      >
                        <UserCheck className="h-4 w-4 text-primary shrink-0" />
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-foreground block truncate">
                            Citizen Demo
                          </span>
                          <span className="text-[10px] text-muted-foreground block truncate">
                            Welfare User
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => fillDemo("admin@schemeguard.test", "admin123")}
                        className="rounded-xl border bg-muted/30 p-2.5 text-left hover:bg-muted transition-colors flex items-center gap-2 group"
                      >
                        <Lock className="h-4 w-4 text-emerald-600 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-foreground block truncate">
                            Admin Demo
                          </span>
                          <span className="text-[10px] text-muted-foreground block truncate">
                            SIEM &amp; Telemetry
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Sign Up Tab */}
              <TabsContent value="signup" className="space-y-4 pt-4">
                <form onSubmit={signUp} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Full Legal Name</Label>
                    <Input
                      placeholder="e.g. Rameshwar Prasad"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="rounded-xl text-xs h-10"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Email Address</Label>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="rounded-xl text-xs h-10"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Password</Label>
                    <Input
                      type="password"
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className="rounded-xl text-xs h-10"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl h-10 text-xs font-bold"
                  >
                    {loading ? "Creating Account…" : "Create Citizen Account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
              By proceeding, you agree to statutory welfare verification governed by the DPDP Act,
              2025.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
