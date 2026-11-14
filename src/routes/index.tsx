import { createFileRoute, Link } from "@tanstack/react-router";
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
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

function PillarCard({
  icon: Icon,
  pillar,
  title,
  desc,
  actionText,
  actionTo,
}: {
  icon: typeof ShieldCheck;
  pillar: string;
  title: string;
  desc: string;
  actionText: string;
  actionTo: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-xs transition hover:border-primary/40 hover:-translate-y-0.5">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground/80">
            {pillar}
          </span>
        </div>
        <h3 className="font-display text-lg font-bold text-foreground leading-snug">{title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
      </div>

      <div className="pt-4 mt-2 border-t border-border/60">
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
        >
          {actionText} <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

function QuestionItem({ q, a }: { q: string; a: string }) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-1.5">
      <div className="flex items-center gap-2">
        <HelpCircle className="h-4 w-4 text-primary shrink-0" />
        <h4 className="text-xs font-bold text-foreground">{q}</h4>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed pl-6">{a}</p>
    </div>
  );
}

function Index() {
  return (
    <main className="space-y-16 sm:space-y-24 py-8 sm:py-16">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>
            Verified Government Data • Deterministic Policy-as-Code • Explainable Cyber Defense
          </span>
        </div>

        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.08]">
          Discover Benefits. Verify Trust.
          <br />
          <span className="text-primary">Stay Protected.</span>
        </h1>

        <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
          SchemeGuard is an authoritative, citizen-first platform that deterministically matches you
          to genuine Central and State welfare programs, flags deceptive phishing links, and guides
          you step-by-step through official applications.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs sm:text-sm font-bold text-primary-foreground shadow-sm hover:opacity-95 transition"
          >
            Create Your Scheme Passport
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/schemes"
            className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card px-5 py-3 text-xs sm:text-sm font-bold text-foreground hover:bg-accent transition"
          >
            Browse Verified Scheme Catalog
          </Link>
        </div>

        {/* High-trust assurance tokens */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Source-Linked to Official
            Gazettes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-emerald-600" /> DPDP Act 2025 Privacy Compliant
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe2 className="h-3.5 w-3.5 text-primary" /> English &amp; Hindi Grounded
          </span>
        </div>
      </section>

      {/* 4 CORE CITIZEN QUESTIONS SECTION */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Helping Citizens Answer Four Critical Questions
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto">
            Traditional directories list thousands of dead schemes with AI chatbots. SchemeGuard is
            built for actionable certainty.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <QuestionItem
            q="Which government schemes might I qualify for?"
            a="Evaluates your age, annual income, domicile state, occupation, and category against officially verified central and state policy notifications."
          />
          <QuestionItem
            q="Why do I qualify, and what could make me ineligible?"
            a="Policy-as-Code engine produces 3 deterministic outcomes: Qualified, Ineligible (with reason), or Insufficient Information (with missing parameters)."
          />
          <QuestionItem
            q="Is the website, message, job offer or link genuine?"
            a="Multi-layer cyber scanner inspects Punycode spoofing, IDN homoglyphs, Levenshtein distance to authentic *.gov.in portals, and advance-fee scam text."
          />
          <QuestionItem
            q="What exactly should I do next to receive the benefit?"
            a="Generates a consolidated Citizen Scheme Passport with a deduplicated document checklist, issuance authorities, and direct links to official portals."
          />
        </div>
      </section>

      {/* THREE CORE PRODUCT PILLARS */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            The Three Foundations of SchemeGuard
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto">
            A unified architecture designed to discover welfare, verify authenticity, and assist
            application journeys.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <PillarCard
            icon={Search}
            pillar="Pillar 1: Discover"
            title="Verified Scheme Knowledge"
            desc="Every scheme includes issuing ministry, versioned eligibility criteria, source gazette notifications, and freshness timestamps."
            actionText="Explore Scheme Catalog"
            actionTo="/schemes"
          />
          <PillarCard
            icon={ShieldAlert}
            pillar="Pillar 2: Protect"
            title="SSRF-Safe Fraud Scanner"
            desc="Detects typo-squatted domains, fake registration fees, and deceptive WhatsApp recruitment offers before you share documents or cash."
            actionText="Scan Content for Scam"
            actionTo="/fraud"
          />
          <PillarCard
            icon={Award}
            pillar="Pillar 3: Assist"
            title="Citizen Scheme Passport"
            desc="A single personalized dashboard consolidating qualified welfare, document preparation checklists, and official portal pathways."
            actionText="View Scheme Passport"
            actionTo="/passport"
          />
        </div>
      </section>

      {/* SIGNATURE SCHEME PASSPORT SHOWCASE */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="rounded-3xl border border-primary/20 bg-card p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary">
                Signature Feature Preview
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                The Citizen Scheme Passport
              </h3>
              <p className="text-xs text-muted-foreground">
                Authoritative, reproducible, and ready for local Common Service Centres (CSCs).
              </p>
            </div>
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition shadow-xs self-start sm:self-center"
            >
              Get Your Passport <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-left">
            <div className="rounded-xl border bg-muted/20 p-4 space-y-1">
              <FileCheck2 className="h-5 w-5 text-emerald-600 mb-1" />
              <p className="text-xs font-bold text-foreground">Deduplicated Documents</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Prepares one combined checklist of documents for all matching schemes, including
                legal alternatives.
              </p>
            </div>
            <div className="rounded-xl border bg-muted/20 p-4 space-y-1">
              <Building2 className="h-5 w-5 text-primary mb-1" />
              <p className="text-xs font-bold text-foreground">Official Portals Only</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Direct authenticated pathways to *.gov.in portals. Never redirects to unauthorized
                third-party brokers.
              </p>
            </div>
            <div className="rounded-xl border bg-muted/20 p-4 space-y-1">
              <FileText className="h-5 w-5 text-amber-600 mb-1" />
              <p className="text-xs font-bold text-foreground">Printable Offline View</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Designed to print or save as PDF for citizens applying in person at local cyber
                cafes or tehsil offices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border/80 pt-8 pb-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span className="font-bold text-foreground">SchemeGuard</span>
            <span>• Citizen Protection &amp; Welfare Discovery Platform</span>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/schemes" className="hover:text-foreground">
              Schemes Catalog
            </Link>
            <Link to="/fraud" className="hover:text-foreground">
              Fraud Scanner
            </Link>
            <Link to="/auth" className="hover:text-foreground font-semibold text-primary">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
