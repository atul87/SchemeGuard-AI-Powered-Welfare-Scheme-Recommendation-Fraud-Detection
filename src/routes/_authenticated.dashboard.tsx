import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api, type Recommendation } from "@/lib/api";
import type { Profile } from "@/lib/eligibility";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ExternalLink,
  TrendingUp,
  User,
  IndianRupee,
  MapPin,
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { ApplyAssistantDialog } from "@/components/ApplyAssistantDialog";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard - SchemeGuard" }] }),
  component: Dashboard,
});

function Dashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [{ profile }, { recommendations }] = await Promise.all([
          api.profile(),
          api.recommendations(10),
        ]);
        setProfile(profile);
        setRecommendations(recommendations);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading recommendations…</p>
        </div>
      </div>
    );

  const hasProfile = profile && (profile.age || profile.income || profile.state);
  const eligible = recommendations.filter((r) => r.eligible).slice(0, 6);
  const totalEligible = recommendations.filter((r) => r.eligible).length;

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          {profile?.full_name ? `Welcome back, ${profile.full_name.split(" ")[0]}! 👋` : "Your Dashboard"}
        </h1>
        <p className="mt-1 text-muted-foreground text-base">
          Personalized government scheme recommendations based on your profile.
        </p>
      </div>

      {/* Profile incomplete banner */}
      {!hasProfile && (
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">Complete your profile to see matches</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Add age, income, category and state to unlock personalised scheme recommendations.
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="shrink-0 flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Fill profile <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Stats row */}
      {hasProfile && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            {
              icon: Award,
              label: "Eligible schemes",
              value: totalEligible,
              color: "text-green-600",
              bg: "bg-green-50 dark:bg-green-950/30",
            },
            {
              icon: IndianRupee,
              label: "Annual income",
              value: profile?.income ? `₹${(profile.income / 100000).toFixed(1)}L` : "—",
              color: "text-blue-600",
              bg: "bg-blue-50 dark:bg-blue-950/30",
            },
            {
              icon: MapPin,
              label: "State",
              value: profile?.state ?? "—",
              color: "text-purple-600",
              bg: "bg-purple-50 dark:bg-purple-950/30",
            },
            {
              icon: ShieldCheck,
              label: "Category",
              value: profile?.category ?? "General",
              color: "text-saffron",
              bg: "bg-orange-50 dark:bg-orange-950/30",
            },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div
              key={label}
              className={`rounded-2xl ${bg} border border-border/50 p-4 flex flex-col gap-2`}
            >
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center bg-white/60 dark:bg-white/5 ${color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-xs text-muted-foreground font-medium">{label}</p>
              <p className="text-lg font-bold capitalize leading-tight">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Recommendations */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Top recommendations
        </h2>
        {eligible.length > 0 && (
          <Link to="/schemes" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {eligible.length === 0 && hasProfile && (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <CheckCircle2 className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="font-medium">No matching schemes right now.</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your profile details.</p>
          <Link
            to="/schemes"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            Browse all schemes <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {eligible.map(({ scheme, score }) => (
          <Card
            key={scheme.id}
            className="rounded-2xl border hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
          >
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-3">
                <CardTitle className="text-base leading-snug">{scheme.name}</CardTitle>
                <Badge
                  className="shrink-0 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10"
                  variant="outline"
                >
                  {score}% match
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground line-clamp-2">{scheme.description}</p>
              {scheme.benefits && (
                <div className="rounded-lg bg-green-50 dark:bg-green-950/30 px-3 py-2 text-xs text-green-800 dark:text-green-300">
                  <span className="font-semibold">Benefit: </span>{scheme.benefits}
                </div>
              )}
              <div className="flex flex-wrap gap-1">
                {scheme.category_tags.slice(0, 4).map((t) => (
                  <Badge key={t} variant="secondary" className="text-xs capitalize rounded-full">
                    {t}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-3 pt-1 border-t border-border/50">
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
        ))}
      </div>
    </div>
  );
}
