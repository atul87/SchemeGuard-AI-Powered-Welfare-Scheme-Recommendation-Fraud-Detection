import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { api, type SchemePassport } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Award,
  Printer,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  ExternalLink,
  ArrowRight,
  User,
  Info,
  CheckSquare,
  Square,
  Landmark,
} from "lucide-react";
import { ApplyAssistantDialog } from "@/components/ApplyAssistantDialog";

export const Route = createFileRoute("/_authenticated/passport")({
  head: () => ({ meta: [{ title: "Citizen Scheme Passport - SchemeGuard" }] }),
  component: SchemePassportPage,
});

const DOC_STORAGE_KEY = "schemeguard_docs_ready";

function SchemePassportPage() {
  const [passport, setPassport] = useState<SchemePassport | null>(null);
  const [loading, setLoading] = useState(true);
  const [readyDocs, setReadyDocs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    (async () => {
      try {
        const { passport } = await api.passport();
        setPassport(passport);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load Scheme Passport");
      } finally {
        setLoading(false);
      }
    })();

    try {
      const saved = window.localStorage.getItem(DOC_STORAGE_KEY);
      if (saved) setReadyDocs(JSON.parse(saved));
    } catch {
      // Ignored
    }
  }, []);

  function toggleDocReady(name: string) {
    const next = { ...readyDocs, [name]: !readyDocs[name] };
    setReadyDocs(next);
    try {
      window.localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignored
    }
  }

  function handlePrint() {
    window.print();
  }

  const {
    citizen,
    summary_metrics,
    eligible_schemes,
    actionable_review_schemes,
    unified_document_checklist,
  } = passport ?? {
    citizen: {
      name: "",
      age: null,
      gender: null,
      formatted_income: "",
      occupation: "",
      category: "",
      readiness_percentage: 0,
      missing_fields: [],
    },
    summary_metrics: {
      eligible_count: 0,
      insufficient_info_count: 0,
      unique_documents_required: 0,
      total_schemes_evaluated: 0,
    },
    eligible_schemes: [],
    actionable_review_schemes: [],
    unified_document_checklist: [],
  };

  const completedDocsCount = useMemo(() => {
    return unified_document_checklist.filter((d) => readyDocs[d.name]).length;
  }, [unified_document_checklist, readyDocs]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground font-medium">
            Assembling your Citizen Scheme Passport…
          </p>
        </div>
      </div>
    );
  }

  if (!passport) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Unable to generate passport. Please try again.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8 max-w-5xl mx-auto space-y-8 print:p-0 print:max-w-none">
      {/* Official Printable Header Seal (Visible in Print Only) */}
      <div className="hidden print:block border-2 border-slate-800 p-4 rounded-xl text-center space-y-1 mb-6">
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-slate-800">
          Government of India & State Welfare Entitlements
        </p>
        <h2 className="text-xl font-bold tracking-tight text-slate-950">
          Official Citizen Scheme Passport (SG-PASSPORT)
        </h2>
        <p className="text-[11px] text-slate-700 font-mono">
          Passport ID: {passport.passport_id} • Verified on:{" "}
          {new Date(passport.generated_at).toLocaleDateString("en-IN")}
        </p>
      </div>

      {/* Screen Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6 print:hidden">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-bold text-primary mb-2">
            <Award className="h-3.5 w-3.5" />
            Official Welfare Discovery Passport
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Citizen Scheme Passport
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Authoritative welfare determinations, source-verified policy versions, and personalized
            application roadmap.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            onClick={handlePrint}
            variant="outline"
            size="sm"
            className="rounded-xl gap-2 font-semibold text-xs border-border/80 hover:bg-accent transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </Button>
          <Link
            to="/schemes"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-opacity shadow-xs"
          >
            All Schemes <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Citizen Demographic Profile Card */}
      <div className="rounded-2xl border bg-card p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
              Verified Citizen Identity
            </span>
          </div>
          <span className="font-mono text-xs font-semibold text-muted-foreground">
            {passport.passport_id}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          <div>
            <p className="text-xs text-muted-foreground">Citizen Name</p>
            <p className="text-sm font-bold text-foreground mt-0.5">{citizen.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Age & Gender</p>
            <p className="text-sm font-bold text-foreground mt-0.5 capitalize">
              {citizen.age ? `${citizen.age} yrs` : "Not specified"} • {citizen.gender || "Any"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Annual Household Income</p>
            <p className="text-sm font-bold text-foreground mt-0.5">{citizen.formatted_income}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Occupation & Category</p>
            <p className="text-sm font-bold text-foreground mt-0.5 capitalize">
              {citizen.occupation} • {citizen.category}
            </p>
          </div>
        </div>

        {citizen.missing_fields.length > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3.5 flex items-start justify-between gap-3 print:hidden">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-amber-900 dark:text-amber-200">
                  Profile Incomplete ({citizen.readiness_percentage}% Verified):{" "}
                </span>
                <span className="text-muted-foreground">
                  Missing {citizen.missing_fields.join(", ")}. Adding these will verify eligibility
                  for more schemes.
                </span>
              </div>
            </div>
            <Link
              to="/profile"
              className="shrink-0 text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Complete Profile <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}
      </div>

      {/* Summary Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border bg-emerald-500/5 border-emerald-500/20 p-4">
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            Qualified Schemes
          </p>
          <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            {summary_metrics.eligible_count}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Mandatory conditions met</p>
        </div>
        <div className="rounded-2xl border bg-amber-500/5 border-amber-500/20 p-4">
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            Action Required
          </p>
          <p className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-1">
            {summary_metrics.insufficient_info_count}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Missing demographic data</p>
        </div>
        <div className="rounded-2xl border bg-blue-500/5 border-blue-500/20 p-4">
          <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">Documents Needed</p>
          <p className="text-2xl font-black text-blue-700 dark:text-blue-400 mt-1">
            {summary_metrics.unique_documents_required}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {completedDocsCount} of {summary_metrics.unique_documents_required} prepared
          </p>
        </div>
        <div className="rounded-2xl border bg-muted/40 border-border p-4">
          <p className="text-xs font-semibold text-muted-foreground">Catalog Evaluated</p>
          <p className="text-2xl font-black text-foreground mt-1">
            {summary_metrics.total_schemes_evaluated}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Verified Central & State</p>
        </div>
      </div>

      {/* Section 1: Qualified Schemes */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-foreground">
            Qualified Welfare Schemes ({eligible_schemes.length})
          </h2>
        </div>

        {eligible_schemes.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center bg-card">
            <Info className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-semibold">No direct matches with current profile</p>
            <p className="text-xs text-muted-foreground mt-1">
              Complete any missing profile fields or explore the full catalog.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {eligible_schemes.map((scheme) => (
              <div
                key={scheme.scheme_id}
                className="rounded-2xl border bg-card p-5 space-y-4 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
                        {scheme.department}
                      </span>
                      <h3 className="text-base font-bold text-foreground leading-snug">
                        {scheme.name}
                      </h3>
                    </div>
                    <Badge className="shrink-0 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 font-mono text-[10px]">
                      Rule {scheme.rule_version}
                    </Badge>
                  </div>

                  <div className="border-l-2 border-emerald-500 pl-3 py-1 text-xs">
                    <span className="font-bold text-foreground block">Verified Benefit:</span>
                    <span className="text-muted-foreground leading-relaxed">{scheme.benefits}</span>
                  </div>

                  {scheme.satisfied_conditions && scheme.satisfied_conditions.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase">
                        Satisfied Criteria:
                      </span>
                      <ul className="space-y-1">
                        {scheme.satisfied_conditions.slice(0, 3).map((cond, i) => (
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
                </div>

                <div className="pt-3 border-t flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {scheme.official_portal && (
                      <a
                        href={scheme.official_portal}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                      >
                        Official Portal <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {scheme.source_document_url && (
                      <a
                        href={scheme.source_document_url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <FileText className="h-3 w-3" /> Gazette
                      </a>
                    )}
                  </div>
                  <ApplyAssistantDialog schemeId={scheme.scheme_id} schemeName={scheme.name} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Review Required Schemes */}
      {actionable_review_schemes.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-foreground">
              Potential Schemes Awaiting Information ({actionable_review_schemes.length})
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {actionable_review_schemes.map((scheme) => (
              <div
                key={scheme.scheme_id}
                className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-foreground">{scheme.name}</p>
                    <Badge
                      variant="outline"
                      className="text-[10px] border-amber-300 text-amber-800 dark:text-amber-300 font-mono"
                    >
                      Info Needed
                    </Badge>
                  </div>
                  <ul className="mt-2 space-y-1">
                    {scheme.missing_information.map((infoText, i) => (
                      <li
                        key={i}
                        className="text-xs text-muted-foreground flex items-start gap-1.5"
                      >
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{infoText}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300 hover:underline"
                >
                  Provide info to unlock <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 3: Interactive Unified Document Preparation Checklist */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">
              Unified Document Checklist ({unified_document_checklist.length})
            </h2>
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            {completedDocsCount}/{unified_document_checklist.length} Prepared
          </span>
        </div>

        <div className="rounded-2xl border bg-card divide-y overflow-hidden shadow-xs">
          {unified_document_checklist.map((doc, idx) => {
            const isReady = Boolean(readyDocs[doc.name]);
            return (
              <div
                key={idx}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors hover:bg-muted/20"
              >
                <div className="flex items-start gap-3 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleDocReady(doc.name)}
                    className="mt-0.5 text-primary shrink-0 focus-visible:outline-none"
                    aria-label={`Mark ${doc.name} as ready`}
                  >
                    {isReady ? (
                      <CheckSquare className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Square className="h-5 w-5 text-muted-foreground" />
                    )}
                  </button>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-bold text-sm ${isReady ? "line-through text-muted-foreground" : "text-foreground"}`}
                      >
                        {doc.name}
                      </span>
                      {doc.is_mandatory && (
                        <Badge variant="secondary" className="text-[10px] font-mono">
                          Mandatory
                        </Badge>
                      )}
                      {isReady && (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                        >
                          Ready for Submission
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground">{doc.purpose}</p>

                    <p className="text-xs text-foreground/80 font-medium">
                      <span className="text-muted-foreground font-normal">Where to obtain: </span>
                      {doc.where_to_get}
                    </p>

                    {doc.alternatives.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/70">
                          Accepted Alternatives:{" "}
                        </span>
                        {doc.alternatives.join(", ")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex flex-wrap gap-1 sm:max-w-xs justify-start sm:justify-end pl-8 sm:pl-0">
                  {doc.applicable_schemes.map((s) => (
                    <Badge
                      key={s}
                      variant="outline"
                      className="text-[10px] border-primary/20 text-primary font-mono"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trust & Provenance Footer */}
      <div className="rounded-2xl border border-border/80 bg-muted/20 p-5 text-xs text-muted-foreground flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{passport.trust_guarantee.notice}</span>
        </div>
        <span className="shrink-0 font-mono text-[10px]">
          Audited: {passport.trust_guarantee.last_catalog_audit}
        </span>
      </div>
    </div>
  );
}
