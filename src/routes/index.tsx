import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Sparkles,
  Search,
  AlertTriangle,
  Gauge,
  MessageCircle,
  Flag,
  Bell,
  FileText,
  ArrowRight,
  CheckCircle2,
  Mic,
  Globe2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

function Feature({
  icon: Icon,
  title,
  desc,
  tint,
}: {
  icon: typeof ShieldCheck;
  title: string;
  desc: string;
  tint: string;
}) {
  return (
    <div className="group relative rounded-2xl border bg-card p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-elegant">
      <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${tint}`}>
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{desc}</p>
    </div>
  );
}

function Step({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <div className="relative rounded-2xl border bg-card p-6 shadow-soft">
      <div className="absolute -top-4 left-6 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground shadow-elegant">
        {n}
      </div>
      <h3 className="mt-2 font-display text-base font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

function Index() {
  return (
    <main>
      {/* HERO */}
      <section className="relative overflow-hidden bg-hero">
        <div className="pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(0.55_0.16_268/0.08)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.55_0.16_268/0.08)_1px,transparent_1px)] bg-[size:44px_44px]" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-24 sm:pt-24 sm:pb-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft backdrop-blur">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-success" />
              Trusted AI | Real schemes | Explainable fraud checks
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Find <span className="text-gradient">real welfare schemes.</span>
              <br />
              Detect the fake ones.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
              SchemeGuard uses AI to recommend government schemes you actually qualify for and flags
              fraud messages, phishing links, and scams with an explainable trust score.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/auth"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-elegant transition hover:opacity-95"
              >
                Get started free
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/schemes"
                className="inline-flex items-center gap-2 rounded-xl border bg-card/70 px-5 py-3 text-sm font-semibold backdrop-blur transition hover:bg-card"
              >
                Browse schemes
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Free to use
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-success" /> No spam
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5 text-primary" /> English & Hindi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mic className="h-3.5 w-3.5 text-primary" /> Voice enabled
              </span>
            </div>
          </div>

          {/* Preview card */}
          <div className="mx-auto mt-14 max-w-4xl">
            <div className="glass rounded-3xl p-4 shadow-elegant sm:p-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border bg-card p-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Gauge className="h-3.5 w-3.5" /> Trust score
                  </div>
                  <div className="mt-2 flex items-end gap-2">
                    <div className="font-display text-3xl font-bold text-success">92</div>
                    <span className="pb-1 text-xs text-success">/ Safe</span>
                  </div>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-[92%] rounded-full bg-success" />
                  </div>
                </div>
                <div className="rounded-2xl border bg-card p-4 sm:col-span-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Fraud signal
                    breakdown
                  </div>
                  <ul className="mt-3 space-y-2 text-sm">
                    <li className="flex items-center justify-between gap-2">
                      <span className="truncate">URL: gov-in-yojana.tk</span>
                      <span className="shrink-0 rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                        Suspicious TLD
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-2">
                      <span className="truncate">Text: "pay Rs. 499 fee to claim"</span>
                      <span className="shrink-0 rounded-md bg-warning/20 px-2 py-0.5 text-xs font-medium text-warning-foreground">
                        Fee request
                      </span>
                    </li>
                    <li className="flex items-center justify-between gap-2">
                      <span className="truncate">AI: impersonation of PM-KISAN</span>
                      <span className="shrink-0 rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                        Fraud
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-4 rounded-2xl border bg-card p-6 shadow-soft sm:grid-cols-4">
          {[
            { k: "500+", v: "Verified schemes" },
            { k: "15+", v: "AI + heuristic checks" },
            { k: "0-100", v: "Explainable trust score" },
            { k: "2 langs", v: "English & Hindi" },
          ].map((s) => (
            <div key={s.v} className="text-center">
              <div className="font-display text-3xl font-bold text-gradient">{s.k}</div>
              <div className="mt-1 text-xs text-muted-foreground">{s.v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Everything you need, in one place
          </h2>
          <p className="mt-3 text-muted-foreground">
            Discovery, eligibility, applications, and fraud protection - designed for real citizens.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Feature
            icon={Search}
            tint="bg-primary/10 text-primary"
            title="Smart eligibility"
            desc="Enter your profile once - see only schemes you qualify for, with clear reasons."
          />
          <Feature
            icon={Sparkles}
            tint="bg-saffron/20 text-saffron-foreground"
            title="AI recommendations"
            desc="Personalized ranking by age, income, category, and state."
          />
          <Feature
            icon={AlertTriangle}
            tint="bg-destructive/10 text-destructive"
            title="Multi-layer fraud"
            desc="AI + heuristics scan text and URLs for phishing, scams, and impersonation."
          />
          <Feature
            icon={Gauge}
            tint="bg-success/15 text-success"
            title="Explainable score"
            desc="Every check returns 0-100 with the exact reasons it was flagged."
          />
          <Feature
            icon={MessageCircle}
            tint="bg-primary/10 text-primary"
            title="Scheme chatbot"
            desc="Ask in English or Hindi - grounded on our verified scheme database."
          />
          <Feature
            icon={FileText}
            tint="bg-accent text-accent-foreground"
            title="Application assistant"
            desc="Step-by-step guidance, documents lists, and a draft cover note."
          />
          <Feature
            icon={Flag}
            tint="bg-warning/20 text-warning-foreground"
            title="Crowd reporting"
            desc="Flag scam messages and URLs. Admins review; the community stays safer."
          />
          <Feature
            icon={Bell}
            tint="bg-primary/10 text-primary"
            title="Real-time alerts"
            desc="In-app notifications when fraud is detected or new schemes match you."
          />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">How SchemeGuard works</h2>
          <p className="mt-3 text-muted-foreground">
            Three quick steps from profile to protection.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          <Step
            n={1}
            title="Create your profile"
            desc="Age, income, state, category - takes less than a minute."
          />
          <Step
            n={2}
            title="Get matched schemes"
            desc="AI ranks eligible schemes with benefits and required documents."
          />
          <Step
            n={3}
            title="Stay scam-safe"
            desc="Paste any message or link. Get an explainable trust score in seconds."
          />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-10 text-center text-primary-foreground shadow-elegant sm:p-16">
          <div className="absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)] bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-[size:32px_32px]" />
          <div className="relative">
            <ShieldCheck className="mx-auto h-10 w-10" />
            <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
              Take control of your benefits.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-primary-foreground/80">
              Join thousands using SchemeGuard to find real schemes and dodge fake ones.
            </p>
            <Link
              to="/auth"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-card px-6 py-3 text-sm font-semibold text-primary shadow-elegant transition hover:opacity-95"
            >
              Get started free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span className="font-display font-semibold text-foreground">SchemeGuard</span>
            <span>(c) {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-4">
            <Link to="/schemes" className="hover:text-foreground">
              Schemes
            </Link>
            <Link to="/auth" className="hover:text-foreground">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
