import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { api, type Recommendation } from "@/lib/api";
import type { CitizenProfile } from "@/lib/eligibility";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ExternalLink,
  Award,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldAlert,
  MessageSquare,
  FileText,
  User,
  Activity,
  Layers,
} from "lucide-react";
import { ApplyAssistantDialog } from "@/components/ApplyAssistantDialog";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Citizen Dashboard - SchemeGuard" }] }),
  component: Dashboard,
});

function Dashboard() {
  const [profile, setProfile] = useState<(CitizenProfile & { full_name?: string | null }) | null>(
    null,
  );
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [{ profile }, { recommendations }] = await Promise.all([
          api.profile(),
          api.recommendations(12),
        ]);
        setProfile(profile);
        setRecommendations(recommendations);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const readinessMetrics = useMemo(() => {
    if (!profile) return { pct: 0, fieldsComplete: 0, totalFields: 5 };
    const fields = [
      Boolean(profile.age),
      Boolean(profile.income !== null && profile.income !== undefined),
      Boolean(profile.state),
      Boolean(profile.occupation),
      Boolean(profile.category),
    ];
    const fieldsComplete = fields.filter(Boolean).length;
    const pct = Math.round((fieldsComplete / fields.length) * 100);
    return { pct, fieldsComplete, totalFields: fields.length };
  }, [profile]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground font-medium">
            Evaluating deterministic eligibility against official gazettes…
          </p>
        </div>
      </div>
    );
  }

  const hasProfile = profile && (profile.age || profile.income || profile.state);
  const eligibleSchemes = recommendations.filter((r) => r.status === "eligible" || r.eligible);
  const pendingSchemes = recommendations.filter((r) => r.status === "insufficient_information");

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Citizen Session
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            {profile?.full_name ? `Namaste, ${profile.full_name}` : "Citizen Dashboard"}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Deterministic policy evaluation against verified central and state welfare
            notifications.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/passport"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-95 transition-opacity"
          >
            <Award className="h-3.5 w-3.5" />
            Scheme Passport
          </Link>
          <Link
            to="/fraud"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-accent transition-colors"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
            Verify Link or Message
          </Link>
        </div>
      </div>

      {/* Signature Feature Hero: Scheme Passport Card */}
      <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-card p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
              <Award className="h-3.5 w-3.5" />
              Signature Citizen Feature
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              Your Sovereign Scheme Passport
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Consolidates your verified benefit determinations, a single deduplicated document
              checklist, and direct links to official government portals into an authoritative,
              printable action plan.
            </p>
          </div>

          <div className="shrink-0 flex flex-col gap-2">
            <Link
              to="/passport"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-95 transition-opacity"
            >
              Open Scheme Passport
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <span className="text-[10px] text-muted-foreground text-center font-mono">
              {eligibleSchemes.length} Active Qualification{eligibleSchemes.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Situational Awareness Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border bg-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-semibold">Profile Readiness</span>
            <User className="h-3.5 w-3.5 text-primary" />
          </div>
          <p className="text-2xl font-black text-foreground">{readinessMetrics.pct}%</p>
          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden mt-1.5">
            <div
              className="h-full bg-primary rounded-full transition-[width] duration-500"
              style={{ width: `${readinessMetrics.pct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-semibold text-emerald-700 dark:text-emerald-300">Qualified</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-600">{eligibleSchemes.length}</p>
          <p className="text-[10px] text-muted-foreground">Deterministic approval</p>
        </div>

        <div className="rounded-2xl border bg-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-semibold text-amber-700 dark:text-amber-300">Action Needed</span>
            <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-600">{pendingSchemes.length}</p>
          <p className="text-[10px] text-muted-foreground">Missing profile fields</p>
        </div>

        <div className="rounded-2xl border bg-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-semibold">Catalog Scope</span>
            <Layers className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <p className="text-2xl font-black text-foreground">{recommendations.length}</p>
          <p className="text-[10px] text-muted-foreground">Evaluated programs</p>
        </div>
      </div>

      {/* Profile Incomplete Banner */}
      {!hasProfile && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="h-9 w-9 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
              <User className="h-5 w-5 text-amber-700 dark:text-amber-300" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                Demographic Profile Incomplete
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                Add your age, income, state, and category to allow the Policy-as-Code engine to
                evaluate government guidelines accurately.
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="shrink-0 rounded-xl bg-amber-700 dark:bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-800 transition-colors"
          >
            Update Demographics
          </Link>
        </div>
      )}

      {/* Primary Discovery Section: Qualified Schemes */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-foreground">
              Qualified Welfare Schemes ({eligibleSchemes.length})
            </h2>
          </div>
          <Link
            to="/schemes"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            Browse All Catalog <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {eligibleSchemes.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center bg-card">
            <CheckCircle2 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-semibold text-foreground">
              No direct matches currently verified
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Ensure your income, state, and category are filled in your profile to trigger
              evaluations.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {eligibleSchemes.slice(0, 4).map((item) => (
              <Card
                key={item.scheme.id}
                className="rounded-2xl border hover:border-primary/40 transition-colors shadow-xs flex flex-col justify-between"
              >
                <CardHeader className="pb-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
                        {item.scheme.department}
                      </span>
                      <CardTitle className="text-base font-bold leading-snug">
                        {item.scheme.name}
                      </CardTitle>
                    </div>
                    <Badge className="shrink-0 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 text-[10px] font-mono">
                      Rule {item.scheme.rule_version || "v2.0"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3.5 pt-0">
                  <div className="border-l-2 border-emerald-500 pl-3 py-1 text-xs">
                    <span className="font-bold text-foreground block">Verified Benefit:</span>
                    <span className="text-muted-foreground leading-relaxed">
                      {item.scheme.benefits}
                    </span>
                  </div>

                  {item.satisfied_conditions && item.satisfied_conditions.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase">
                        Satisfied Policy Rules:
                      </span>
                      <ul className="space-y-1">
                        {item.satisfied_conditions.slice(0, 3).map((cond, i) => (
                          <li
                            key={i}
                            className="text-xs text-muted-foreground flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                            <span className="truncate">{cond}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-2 border-t flex items-center justify-between gap-2">
                    {item.scheme.official_portal && (
                      <a
                        href={item.scheme.official_portal}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                      >
                        Official Portal <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <ApplyAssistantDialog schemeId={item.scheme.id} schemeName={item.scheme.name} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Secondary Discovery Section: Pending / Missing Information */}
      {pendingSchemes.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-foreground">
              Potentially Qualified Schemes ({pendingSchemes.length})
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            These schemes may apply to you, but mandatory profile parameters are missing.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {pendingSchemes.slice(0, 4).map((item) => (
              <div
                key={item.scheme.id}
                className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-bold text-foreground">{item.scheme.name}</p>
                  <p className="text-[11px] text-muted-foreground mt-1 line-clamp-1">
                    {item.next_step_summary}
                  </p>
                </div>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300 hover:underline"
                >
                  Complete Details to Unlock <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3 Pillar Guidance Hub */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 space-y-2">
          <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <FileText className="h-4 w-4" />
          </div>
          <p className="text-sm font-bold text-foreground">Document Explainer</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Understand why each document is required, accepted legal alternatives, and issuance
            authorities.
          </p>
          <Link
            to="/passport"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline pt-1"
          >
            View Document Checklist <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-2">
          <div className="h-8 w-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <p className="text-sm font-bold text-foreground">Fraud & Link Scanner</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Screen suspicious SMS messages, WhatsApp job offers, and look-alike URLs before sharing
            data.
          </p>
          <Link
            to="/fraud"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline pt-1"
          >
            Scan Suspicious Content <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-2">
          <div className="h-8 w-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
            <MessageSquare className="h-4 w-4" />
          </div>
          <p className="text-sm font-bold text-foreground">Welfare Assistant</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Conversational RAG assistant grounded on official gazette notifications and policy
            guidelines.
          </p>
          <Link
            to="/chat"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline pt-1"
          >
            Ask Questions in EN/HI <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
