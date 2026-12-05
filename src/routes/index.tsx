import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ShieldCheck,
  Search,
  ShieldAlert,
  Award,
  ArrowRight,
  FileCheck2,
  CheckCircle2,
  Lock,
  Globe2,
  HelpCircle,
  Building2,
  FileText,
  AlertTriangle,
  Zap,
  ArrowUpRight,
  Terminal,
  Fingerprint,
  Check,
  ExternalLink,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

const DEMO_UI_ENABLED =
  import.meta.env.VITE_ENABLE_DEMO === "true" ||
  (!import.meta.env.PROD && import.meta.env.VITE_ENABLE_DEMO !== "false");

type ThreatScenario = {
  id: string;
  name: string;
  input: string;
  type: "safe" | "phishing" | "scam";
  riskScore: number;
  verdict: string;
  flags: string[];
  recommendation: string;
};

const SAMPLE_SCENARIOS: ThreatScenario[] = [
  {
    id: "official",
    name: "Official Portal",
    input: "https://pmkisan.gov.in/portal/beneficiary",
    type: "safe",
    riskScore: 0,
    verdict: "Authentic Sovereign Portal",
    flags: ["Verified gov.in TLD", "Valid NIC Sovereign Domain", "Clean SSL Certificate"],
    recommendation: "Safe to proceed and enter legitimate welfare credentials.",
  },
  {
    id: "punycode",
    name: "Punycode Phishing",
    input: "https://xn--pm-ksan-dza.com/update-dbt",
    type: "phishing",
    riskScore: 92,
    verdict: "Critical Impersonation Attack",
    flags: [
      "Punycode homoglyph spoofing (xn--)",
      "Levenshtein distance impersonates PM-KISAN",
      "Non-government commercial TLD (.com)",
    ],
    recommendation:
      "Never enter Aadhaar, bank details, or OTP. Domain flagged for CERT-In blocklist.",
  },
  {
    id: "whatsapp",
    name: "Fake WhatsApp Subsidy",
    input: "Claim ₹50,000 PMAY grant instantly! Pay ₹499 fee on UPI: gov-dbt@oksbi",
    type: "scam",
    riskScore: 88,
    verdict: "Advance-Fee Extortion Scam",
    flags: [
      "Demands upfront registration fee for free DBT welfare",
      "Urgency keywords ('instantly', 'limited quota')",
      "Private UPI handle masquerading as treasury portal",
    ],
    recommendation: "Legitimate government schemes never charge processing or registration fees.",
  },
];

function Index() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"passport" | "radar">("passport");
  const [selectedScenario, setSelectedScenario] = useState<ThreatScenario>(SAMPLE_SCENARIOS[1]);
  const [copiedSeal, setCopiedSeal] = useState(false);

  const copySeal = () => {
    navigator.clipboard.writeText("SG-PASSPORT-2026-A4F9");
    setCopiedSeal(true);
    setTimeout(() => setCopiedSeal(false), 2000);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-background text-foreground">
      {/* Sovereign Ambient Background Accent (Tokens Only - No Slop) */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-hero" aria-hidden="true" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8 space-y-20 sm:space-y-28">
        {/* HERO SECTION WITH DUAL-COLUMN LIVE INTELLIGENCE CONSOLE */}
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Left Column: Command & Value Proposition */}
          <div className="space-y-6 lg:col-span-7 lg:pr-4">
            {/* Sovereign Authority Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verified welfare intelligence</span>
            </div>

            {/* Main Display Headline */}
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.02]">
              Find benefits.
              <br />
              <span className="text-primary">Block scams.</span>
            </h1>

            {/* Hero Subtitle */}
            <p className="max-w-lg text-sm sm:text-base text-muted-foreground leading-relaxed">
              Check official schemes, understand results, and spot suspicious links before sharing
              data.
            </p>

            {/* Action CTA Cluster */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/auth"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground shadow-sm motion-safe:transition motion-reduce:transition-none hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] sm:text-sm"
              >
                Check your eligibility
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/schemes"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-xs font-bold text-foreground motion-safe:transition motion-reduce:transition-none hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] sm:text-sm"
              >
                Browse verified schemes
              </Link>

              {DEMO_UI_ENABLED && (
                <Link
                  to="/auth"
                  className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-semibold text-primary motion-safe:transition motion-reduce:transition-none hover:text-primary/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
                  title="Explore SchemeGuard with a seeded citizen profile"
                >
                  <Zap className="h-3.5 w-3.5 text-primary" />
                  <span>Try the demo</span>
                </Link>
              )}
            </div>

            {/* High-Trust Verification Attributes */}
            <div className="grid grid-cols-2 gap-3 border-t border-border/80 pt-5 sm:grid-cols-4">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-foreground flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  Official Gazettes
                </span>
                <p className="text-[11px] text-muted-foreground">Source-linked rules</p>
              </div>

              <div className="space-y-0.5">
                <span className="text-xs font-bold text-foreground flex items-center gap-1">
                  <Terminal className="h-3.5 w-3.5 text-primary shrink-0" />
                  Policy-as-Code
                </span>
                <p className="text-[11px] text-muted-foreground">Deterministic logic</p>
              </div>

              <div className="space-y-0.5">
                <span className="text-xs font-bold text-foreground flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  DPDP Act 2023
                </span>
                <p className="text-[11px] text-muted-foreground">Proactive privacy</p>
              </div>

              <div className="space-y-0.5">
                <span className="text-xs font-bold text-foreground flex items-center gap-1">
                  <Globe2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  English &amp; Hindi
                </span>
                <p className="text-[11px] text-muted-foreground">Grounded bilingual</p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Live Intelligence Terminal */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-card/90 p-5 shadow-elegant sm:p-6">
              <div className="relative space-y-4">
                {/* Terminal Navigation Bar */}
                <div className="flex items-center justify-between border-b border-border/80 pb-3">
                  <div
                    className="flex items-center gap-1.5"
                    role="tablist"
                    aria-label="Product preview"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "passport"}
                      onClick={() => setActiveTab("passport")}
                      className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-bold motion-safe:transition motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 ${
                        activeTab === "passport"
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Scheme Passport
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTab === "radar"}
                      onClick={() => setActiveTab("radar")}
                      className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-bold motion-safe:transition motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 ${
                        activeTab === "radar"
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Live Cyber Radar
                    </button>
                  </div>

                  <span className="text-[11px] font-semibold text-muted-foreground">
                    Interactive preview
                  </span>
                </div>

                {/* TAB 1: SCHEME PASSPORT INTERACTIVE PREVIEW */}
                {activeTab === "passport" && (
                  <div className="space-y-4">
                    {/* Citizen Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Sovereign Citizen Dossier</p>
                        <p className="text-sm font-bold text-foreground">Ramesh Kumar</p>
                        <p className="text-xs text-muted-foreground">
                          Agrarian Household • Domicile: Uttar Pradesh
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        Eligible (3 Schemes)
                      </span>
                    </div>

                    {/* Matched Scheme Slices */}
                    <div className="space-y-2">
                      <div className="rounded-xl border border-border/80 bg-muted/20 p-2.5 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-foreground">PM-KISAN</p>
                          <p className="text-[11px] text-muted-foreground">
                            Direct Income Support: ₹6,000 / year
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                          100% Match
                        </span>
                      </div>

                      <div className="rounded-xl border border-border/80 bg-muted/20 p-2.5 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-foreground">
                            PM Shram Yogi Maandhan
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Monthly Pension: ₹3,000 after age 60
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                          Qualified
                        </span>
                      </div>

                      <div className="rounded-xl border border-border/80 bg-muted/20 p-2.5 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-foreground">PMAY Gramin Housing</p>
                          <p className="text-[11px] text-muted-foreground">
                            Construction Grant: ₹1,20,000
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-md">
                          SECC Match
                        </span>
                      </div>
                    </div>

                    {/* Document Readiness Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">CSC Document Readiness</span>
                        <span className="font-bold text-foreground">3 of 3 Verified</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-emerald-500 w-full rounded-full" />
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        Aadhaar Card, Land Record (Khatauni), Bank Passbook
                      </p>
                    </div>

                    {/* Cryptographic Seal Bar */}
                    <div className="rounded-xl border border-border/80 bg-card p-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <Fingerprint className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span className="font-mono text-[11px] text-muted-foreground">
                          SG-PASSPORT-2026-A4F9
                        </span>
                      </div>
                      <button
                        onClick={copySeal}
                        className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
                      >
                        {copiedSeal ? <Check className="h-3 w-3 text-emerald-600" /> : null}
                        {copiedSeal ? "Copied" : "Copy Seal"}
                      </button>
                    </div>

                    <Link
                      to="/auth"
                      className="block min-h-11 w-full rounded-xl bg-primary px-3 py-3 text-center text-xs font-bold text-primary-foreground transition hover:bg-primary/90"
                    >
                      Build your passport
                    </Link>
                  </div>
                )}

                {/* TAB 2: LIVE CYBER THREAT RADAR */}
                {activeTab === "radar" && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5">
                        Select Simulated Test Vector
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {SAMPLE_SCENARIOS.map((scenario) => (
                          <button
                            key={scenario.id}
                            onClick={() => setSelectedScenario(scenario)}
                            className={`min-h-11 rounded-lg p-2 text-left text-xs font-bold border motion-safe:transition motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 ${
                              selectedScenario.id === scenario.id
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border/80 bg-muted/20 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {scenario.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Scanned Input Box */}
                    <div className="rounded-xl border border-border/80 bg-muted/20 p-2.5 space-y-1">
                      <span className="text-[10px] font-mono text-muted-foreground">
                        Input Target:
                      </span>
                      <p className="text-xs font-mono break-all text-foreground font-medium">
                        {selectedScenario.input}
                      </p>
                    </div>

                    {/* Threat Verdict */}
                    <div
                      className={`rounded-xl border p-3 space-y-2 ${
                        selectedScenario.type === "safe"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                          : "border-destructive/30 bg-destructive/10 text-destructive dark:text-destructive-foreground"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          {selectedScenario.type === "safe" ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <ShieldAlert className="h-4 w-4 text-destructive" />
                          )}
                          {selectedScenario.verdict}
                        </span>
                        <span className="font-mono text-xs font-extrabold">
                          Risk: {selectedScenario.riskScore}/100
                        </span>
                      </div>

                      <ul className="space-y-1 text-[11px] list-disc list-inside">
                        {selectedScenario.flags.map((flag, idx) => (
                          <li key={idx}>{flag}</li>
                        ))}
                      </ul>

                      <p className="text-[11px] pt-1 border-t border-border/50 text-foreground/80 font-medium">
                        Action: {selectedScenario.recommendation}
                      </p>
                    </div>

                    <Link
                      to="/fraud"
                      className="block min-h-11 w-full rounded-xl border border-border bg-card px-3 py-3 text-center text-xs font-bold text-foreground transition hover:bg-accent"
                    >
                      Open the full scanner
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4 CORE CITIZEN QUESTIONS (ENGINEERED ASYMMETRIC GRID) */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-primary">Purpose-Driven Welfare</span>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Helping Citizens Answer Four Critical Questions
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
              Traditional directories list thousands of dead schemes with AI chatbots. SchemeGuard
              is built for actionable, statutory certainty.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-3 hover:border-primary/40 transition">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Search className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-foreground">
                  Which government schemes might I qualify for?
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pl-10.5">
                Evaluates age, annual income, domicile state, land holding, and social category
                against officially verified central and state gazette notifications. Never makes
                assumptions.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-3 hover:border-primary/40 transition">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-foreground">
                  Why do I qualify, and what could make me ineligible?
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pl-10.5">
                Our Policy-as-Code engine produces 3 deterministic outcomes: Qualified, Ineligible
                (with exact legal clause), or Insufficient Information (with missing parameters).
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-3 hover:border-primary/40 transition">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-foreground">
                  Is the website, SMS, or job offer genuine?
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pl-10.5">
                Multi-vector cyber scanner inspects Punycode spoofing, IDN homoglyphs, Levenshtein
                distance to authentic *.gov.in portals, and advance-fee scam extortion patterns.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-3 hover:border-primary/40 transition">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                  <Award className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-foreground">
                  What exactly should I do next to receive the benefit?
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pl-10.5">
                Generates a consolidated Citizen Scheme Passport with a deduplicated document
                checklist, issuing authorities, and authenticated direct pathways to official
                government portals.
              </p>
            </div>
          </div>
        </section>

        {/* THREE CORE PRODUCT PILLARS */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-primary">System Architecture</span>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              The Three Foundations of SchemeGuard
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
              A unified architecture designed to discover welfare, verify authenticity, and assist
              application journeys.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {/* Pillar 1 */}
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs hover:border-primary/40 transition">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Search className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-muted-foreground">Pillar 1: Discover</span>
                <h3 className="font-display text-base font-bold text-foreground leading-snug">
                  Verified Scheme Knowledge
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Every scheme includes issuing ministry, versioned eligibility criteria, source
                  gazette notifications, and freshness timestamps.
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-border/80">
                <Link
                  to="/schemes"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  Explore Scheme Catalog <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs hover:border-primary/40 transition">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-muted-foreground">Pillar 2: Protect</span>
                <h3 className="font-display text-base font-bold text-foreground leading-snug">
                  SSRF-Safe Fraud Scanner
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Detects typo-squatted domains, fake registration fees, and deceptive WhatsApp
                  recruitment offers before citizens share documents or cash.
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-border/80">
                <Link
                  to="/fraud"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  Scan Content for Scam <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs hover:border-primary/40 transition">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <Award className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-muted-foreground">Pillar 3: Assist</span>
                <h3 className="font-display text-base font-bold text-foreground leading-snug">
                  Citizen Scheme Passport
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  A single personalized dashboard consolidating qualified welfare, document
                  preparation checklists, and official portal pathways.
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-border/80">
                <Link
                  to="/passport"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  View Scheme Passport <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SIGNATURE SCHEME PASSPORT SHOWCASE */}
        <section className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-primary">Signature Innovation</span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                The Citizen Scheme Passport
              </h2>
              <p className="text-xs text-muted-foreground">
                Authoritative, reproducible, and ready for local Common Service Centres (CSCs).
              </p>
            </div>
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-95 transition shadow-xs self-start sm:self-center"
            >
              Get Your Passport <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 text-left">
            <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-1.5">
              <FileCheck2 className="h-5 w-5 text-emerald-600 mb-1" />
              <p className="text-xs font-bold text-foreground">Deduplicated Documents</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Prepares one combined checklist of documents across all matching schemes,
                eliminating redundant trips to tehsil offices.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-1.5">
              <Building2 className="h-5 w-5 text-primary mb-1" />
              <p className="text-xs font-bold text-foreground">Official Portals Only</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Direct authenticated pathways to *.gov.in portals. Never redirects to unauthorized
                third-party brokers or fee extractors.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-1.5">
              <FileText className="h-5 w-5 text-amber-600 mb-1" />
              <p className="text-xs font-bold text-foreground">Printable Offline View</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Dedicated print stylesheet designed for physical submission at local cyber cafes,
                panchayat offices, or CSC desks.
              </p>
            </div>
          </div>
        </section>

        {/* STATUTORY TRUST & DPDP ACT 2023 COMPLIANCE */}
        <section className="rounded-2xl border border-border/80 bg-muted/10 p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-foreground">
                  Digital Personal Data Protection Act, 2023 Readiness
                </h2>
              </div>
              <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                SchemeGuard is architected with privacy-by-design principles: proactive support for
                forthcoming Section 12 erasure requirements, 1-click voluntary data export, and zero
                third-party tracking cookies.
              </p>
            </div>

            <Link
              to="/auth"
              className="text-xs font-bold text-primary hover:underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              View privacy rights
            </Link>
          </div>
        </section>

        {/* BOTTOM FAST-ONBOARDING BANNER */}
        <section className="rounded-3xl border border-primary/20 bg-primary/5 p-8 sm:p-12 text-center space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Ready to Discover and Protect Your Welfare Rights?
          </h2>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Join thousands of citizens using SchemeGuard to get transparent eligibility evaluations,
            verify application links, and stay shielded from predatory cyber fraud.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs sm:text-sm font-bold text-primary-foreground shadow-sm hover:opacity-95 transition"
            >
              Get Started with SchemeGuard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/schemes"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-xs sm:text-sm font-bold text-foreground hover:bg-accent transition"
            >
              Browse Welfare Schemes
            </Link>
          </div>
        </section>

        {/* REFINED CIVIC FOOTER */}
        <footer className="border-t border-border pt-8 pb-12 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span className="font-bold text-foreground">SchemeGuard</span>
              <span>• Citizen Protection &amp; Welfare Discovery Platform</span>
            </div>

            <div className="flex items-center gap-6">
              <Link to="/schemes" className="hover:text-foreground transition">
                Scheme Catalog
              </Link>
              <Link to="/fraud" className="hover:text-foreground transition">
                Fraud Scanner
              </Link>
              <Link to="/passport" className="hover:text-foreground transition">
                Scheme Passport
              </Link>
              <Link
                to="/auth"
                className="hover:text-foreground font-semibold text-primary transition"
              >
                Sign In
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-muted-foreground/80 border-t border-border/60 pt-4">
            <p>
              SchemeGuard provides verified scheme intelligence based on official Government of
              India gazettes. Not a substitute for official portal submissions.
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>All Systems Operational</span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
