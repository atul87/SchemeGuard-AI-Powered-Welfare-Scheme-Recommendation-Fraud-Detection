import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { evaluateSchemeEligibility, type CitizenProfile, type Scheme } from "@/lib/eligibility";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  Search,
  FileText,
  AlertCircle,
  Building2,
  ShieldCheck,
  RotateCcw,
  Tag,
} from "lucide-react";
import { ApplyAssistantDialog } from "@/components/ApplyAssistantDialog";

export const Route = createFileRoute("/_authenticated/schemes")({
  head: () => ({ meta: [{ title: "Verified Scheme Catalog - SchemeGuard" }] }),
  component: SchemesPage,
});

const CATEGORIES = [
  "All",
  "Agriculture",
  "Education",
  "Healthcare",
  "Social Security",
  "Financial Inclusion",
] as const;

function SchemesPage() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "eligible" | "missing_info" | "ineligible">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedLevel, setSelectedLevel] = useState<"all" | "central" | "state">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [{ schemes }, { profile }] = await Promise.all([api.schemes(), api.profile()]);
        setSchemes(schemes);
        setProfile(profile);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const evaluations = useMemo(() => {
    return schemes.map((scheme) => ({
      scheme,
      evaluation: evaluateSchemeEligibility(profile, scheme),
    }));
  }, [schemes, profile]);

  const filtered = useMemo(() => {
    const query = q.toLowerCase().trim();
    return evaluations.filter(({ scheme, evaluation }) => {
      const matchesQuery =
        !query ||
        scheme.name.toLowerCase().includes(query) ||
        (scheme.short_name || "").toLowerCase().includes(query) ||
        (scheme.department || "").toLowerCase().includes(query) ||
        (scheme.brief || scheme.description || "").toLowerCase().includes(query) ||
        (scheme.tags || scheme.category_tags || []).some((t) => t.toLowerCase().includes(query));

      if (!matchesQuery) return false;

      // Category filter
      if (selectedCategory !== "All") {
        const schemeCat = (scheme.category || "").toLowerCase();
        const targetCat = selectedCategory.toLowerCase();
        const matchesCategory =
          schemeCat.includes(targetCat) ||
          (scheme.category_tags || []).some((t) => t.toLowerCase().includes(targetCat));
        if (!matchesCategory) return false;
      }

      // Level filter (central vs state)
      if (selectedLevel !== "all") {
        if (scheme.level.toLowerCase() !== selectedLevel) return false;
      }

      // Eligibility filter
      if (filter === "all") return true;
      if (filter === "eligible") return evaluation.status === "eligible";
      if (filter === "missing_info") return evaluation.status === "insufficient_information";
      if (filter === "ineligible") return evaluation.status === "not_eligible";
      return true;
    });
  }, [evaluations, q, filter, selectedCategory, selectedLevel]);

  const counts = useMemo(() => {
    return {
      eligible: evaluations.filter((e) => e.evaluation.status === "eligible").length,
      missing_info: evaluations.filter((e) => e.evaluation.status === "insufficient_information")
        .length,
      ineligible: evaluations.filter((e) => e.evaluation.status === "not_eligible").length,
    };
  }, [evaluations]);

  function resetFilters() {
    setQ("");
    setFilter("all");
    setSelectedCategory("All");
    setSelectedLevel("all");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground font-medium">
            Loading verified scheme catalog…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b pb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-bold text-primary mb-2">
          <ShieldCheck className="h-3.5 w-3.5" />
          Verified Central & State Repository
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Statutory Welfare Scheme Catalog
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-2xl leading-relaxed">
          Every scheme is source-linked to official gazette notifications and policy guidelines,
          with deterministic eligibility rule tracking.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by scheme name, ministry, category, or benefit keyword…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-10 rounded-xl text-xs h-10"
            />
          </div>

          {/* Eligibility status filter */}
          <div className="flex flex-wrap gap-1.5 shrink-0">
            {(
              [
                { key: "all", label: `All (${schemes.length})` },
                { key: "eligible", label: `✓ Qualified (${counts.eligible})` },
                { key: "missing_info", label: `ℹ Info Needed (${counts.missing_info})` },
                { key: "ineligible", label: `✗ Ineligible (${counts.ineligible})` },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors border ${
                  filter === key
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-card text-muted-foreground border-border hover:bg-accent/60"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Category and Level Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-muted-foreground mr-1" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  selectedCategory === cat
                    ? "bg-secondary text-secondary-foreground font-bold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { key: "all", label: "All Levels" },
                { key: "central", label: "Central" },
                { key: "state", label: "State" },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedLevel(key)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-mono transition-colors border ${
                  selectedLevel === key
                    ? "bg-primary/10 text-primary border-primary/30 font-bold"
                    : "text-muted-foreground border-transparent hover:bg-muted"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scheme Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-12 text-center space-y-3">
          <Search className="h-10 w-10 text-muted-foreground mx-auto" />
          <div>
            <p className="font-bold text-foreground">No schemes match your criteria</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Try adjusting your search terms or clearing active filters.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            className="rounded-xl gap-1.5 text-xs font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map(({ scheme, evaluation }) => {
            const status = evaluation.status;
            return (
              <div
                key={scheme.id}
                className="rounded-2xl border bg-card p-5 space-y-4 shadow-xs flex flex-col justify-between hover:border-primary/40 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-mono uppercase">
                        <Building2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{scheme.department || scheme.ministry}</span>
                      </div>
                      <h3 className="text-base font-bold text-foreground leading-snug">
                        {scheme.name}
                      </h3>
                    </div>

                    {status === "eligible" ? (
                      <Badge className="shrink-0 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 text-[10px] gap-1 font-mono">
                        <CheckCircle2 className="h-3 w-3" /> Qualified
                      </Badge>
                    ) : status === "insufficient_information" ? (
                      <Badge
                        variant="outline"
                        className="shrink-0 border-amber-300 text-amber-800 dark:text-amber-300 text-[10px] gap-1 font-mono"
                      >
                        <AlertCircle className="h-3 w-3 text-amber-600" /> Info Needed
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="shrink-0 text-[10px] text-muted-foreground gap-1 font-mono"
                      >
                        <XCircle className="h-3 w-3" /> Ineligible
                      </Badge>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {scheme.brief || scheme.description}
                  </p>

                  {scheme.benefits && (
                    <div className="border-l-2 border-emerald-500 pl-3 py-0.5 text-xs">
                      <span className="font-bold text-foreground">Verified Benefit: </span>
                      <span className="text-muted-foreground">{scheme.benefits}</span>
                    </div>
                  )}

                  {/* Deterministic Explanation */}
                  {status === "eligible" && evaluation.satisfied_conditions.length > 0 && (
                    <div className="space-y-1">
                      <span className="font-mono text-[10px] text-muted-foreground uppercase block">
                        Satisfied Criteria:
                      </span>
                      <ul className="space-y-0.5">
                        {evaluation.satisfied_conditions.slice(0, 2).map((s, idx) => (
                          <li
                            key={idx}
                            className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                            <span className="truncate">{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {status === "insufficient_information" &&
                    evaluation.missing_information.length > 0 && (
                      <div className="space-y-0.5 text-xs text-amber-800 dark:text-amber-300">
                        <span className="font-mono text-[10px] uppercase block">
                          Missing Required Profile Fields:
                        </span>
                        <p className="text-[11px] text-muted-foreground">
                          {evaluation.missing_information.join("; ")}
                        </p>
                      </div>
                    )}

                  {status === "not_eligible" && evaluation.failed_conditions.length > 0 && (
                    <div className="space-y-0.5 text-xs text-destructive">
                      <span className="font-mono text-[10px] uppercase block">
                        Reason for Ineligibility:
                      </span>
                      <p className="text-[11px]">{evaluation.failed_conditions[0]}</p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="font-mono text-[10px]">
                      Rule {scheme.rule_version || "v2.0"}
                    </span>
                    {scheme.source_document_url && (
                      <a
                        href={scheme.source_document_url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                      >
                        <FileText className="h-3 w-3" /> Gazette Source
                      </a>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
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
                    <ApplyAssistantDialog schemeId={scheme.id} schemeName={scheme.name} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
