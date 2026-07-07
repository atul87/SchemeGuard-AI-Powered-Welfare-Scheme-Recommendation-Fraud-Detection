import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { checkEligibility, type Profile, type Scheme } from "@/lib/eligibility";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, ExternalLink, Search, FileText } from "lucide-react";
import { ApplyAssistantDialog } from "@/components/ApplyAssistantDialog";

export const Route = createFileRoute("/_authenticated/schemes")({
  head: () => ({ meta: [{ title: "Schemes - SchemeGuard" }] }),
  component: SchemesPage,
});

function SchemesPage() {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "eligible" | "not-eligible">("all");

  useEffect(() => {
    (async () => {
      const [{ schemes }, { profile }] = await Promise.all([api.schemes(), api.profile()]);
      setSchemes(schemes);
      setProfile(profile);
    })();
  }, []);

  const filtered = useMemo(() => {
    const query = q.toLowerCase().trim();
    return schemes.filter((scheme) => {
      const matchesQuery =
        !query ||
        scheme.name.toLowerCase().includes(query) ||
        scheme.description.toLowerCase().includes(query) ||
        scheme.category_tags.some((tag) => tag.toLowerCase().includes(query));

      if (!matchesQuery) return false;
      if (filter === "all") return true;

      const result = profile ? checkEligibility(profile, scheme) : null;
      if (filter === "eligible") return result?.eligible === true;
      if (filter === "not-eligible") return result?.eligible === false;
      return true;
    });
  }, [schemes, q, filter, profile]);

  const eligibleCount = useMemo(() => {
    if (!profile) return 0;
    return schemes.filter((s) => checkEligibility(profile, s)?.eligible).length;
  }, [schemes, profile]);

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">All Schemes</h1>
        </div>
        <p className="text-muted-foreground">
          {schemes.length} verified government schemes.
          {profile && ` You are eligible for ${eligibleCount} of them.`}
        </p>
      </div>

      {/* Search + filter toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, description, or category tag…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9 rounded-xl"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "eligible", "not-eligible"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors border ${
                filter === f
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:bg-accent"
              }`}
            >
              {f === "all" ? "All" : f === "eligible" ? "✓ Eligible" : "✗ Not eligible"}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed bg-card p-12 text-center">
          <Search className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="font-medium">No schemes match your search.</p>
          <p className="text-sm text-muted-foreground mt-1">Try a different keyword or reset the filter.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((scheme) => {
          const result = profile ? checkEligibility(profile, scheme) : null;
          const isEligible = result?.eligible;

          return (
            <Card
              key={scheme.id}
              className="rounded-2xl hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden border"
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-base leading-snug">{scheme.name}</CardTitle>
                  {result &&
                    (isEligible ? (
                      <Badge className="shrink-0 bg-green-100 text-green-800 border-green-200 hover:bg-green-100 gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Eligible
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="shrink-0 gap-1">
                        <XCircle className="h-3 w-3" /> Not eligible
                      </Badge>
                    ))}
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">{scheme.description}</p>

                {scheme.benefits && (
                  <div className="rounded-lg bg-green-50 dark:bg-green-950/30 px-3 py-2 text-xs text-green-800 dark:text-green-300">
                    <span className="font-semibold">Benefit: </span>{scheme.benefits}
                  </div>
                )}

                {result && !result.eligible && result.reasons.length > 0 && (
                  <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                    <span className="font-semibold">Why not: </span>{result.reasons.join(" · ")}
                  </div>
                )}

                <div className="flex flex-wrap gap-1">
                  {scheme.category_tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs capitalize rounded-full">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {scheme.documents_required.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium">Docs: </span>
                    {scheme.documents_required.join(", ")}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-2 border-t border-border/50">
                  {scheme.official_link && (
                    <a
                      href={scheme.official_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                    >
                      Official site <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <ApplyAssistantDialog schemeId={scheme.id} schemeName={scheme.name} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
