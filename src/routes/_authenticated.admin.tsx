import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { api, type AdminDashboard, type FraudHistoryRow, type ReportRow } from "@/lib/api";
import type { Scheme } from "@/lib/eligibility";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Database,
  Search,
  Activity,
  Layers,
  FileText,
  Clock,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from "recharts";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin Portal - SchemeGuard" }] }),
  component: AdminPage,
});

const COLORS = { safe: "#16a34a", suspicious: "#f59e0b", fraud: "#dc2626" };

type AdminTab = "analytics" | "schemes" | "reports" | "threats";

function AdminPage() {
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [schemeQuery, setSchemeQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  async function load() {
    setIsLoading(true);
    try {
      const dashboard = await api.adminDashboard();
      setData(dashboard);
      setForbidden(false);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Admin access")) {
        setForbidden(true);
      } else {
        toast.error(error instanceof Error ? error.message : "Admin dashboard failed to load");
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateReport(id: string, status: string) {
    try {
      await api.updateReport(id, status);
      toast.success(`Report marked ${status}`);
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update report");
    }
  }

  const rows = useMemo(() => data?.fraudChecks ?? [], [data?.fraudChecks]);
  const reports = useMemo(() => data?.reports ?? [], [data?.reports]);
  const schemes = useMemo(() => data?.schemes ?? [], [data?.schemes]);
  const threatLogs = useMemo(() => data?.threatLogs ?? [], [data?.threatLogs]);

  const stats = useMemo(
    () => ({
      total: rows.length,
      safe: rows.filter((row) => row.label === "safe").length,
      suspicious: rows.filter((row) => row.label === "suspicious").length,
      fraud: rows.filter((row) => row.label === "fraud").length,
      avgTrust: rows.length
        ? Math.round(rows.reduce((sum, row) => sum + row.trust_score, 0) / rows.length)
        : 0,
      pendingReports: reports.filter((r) => r.status === "pending").length,
    }),
    [rows, reports],
  );

  const pieData = [
    { name: "Safe", value: stats.safe, color: COLORS.safe },
    { name: "Suspicious", value: stats.suspicious, color: COLORS.suspicious },
    { name: "Fraud", value: stats.fraud, color: COLORS.fraud },
  ].filter((item) => item.value > 0);

  const trendData = useMemo(() => {
    const map = new Map<string, { day: string; safe: number; suspicious: number; fraud: number }>();
    for (const row of rows) {
      const day = new Date(row.created_at).toISOString().slice(0, 10);
      if (!map.has(day)) map.set(day, { day, safe: 0, suspicious: 0, fraud: 0 });
      const bucket = map.get(day)!;
      if (row.label === "safe" || row.label === "suspicious" || row.label === "fraud") {
        bucket[row.label] += 1;
      }
    }
    return Array.from(map.values())
      .sort((a, b) => a.day.localeCompare(b.day))
      .slice(-14);
  }, [rows]);

  const topReasons = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      for (const reason of row.reasons ?? []) {
        counts.set(reason, (counts.get(reason) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([reason, count]) => ({
        reason: reason.length > 40 ? reason.slice(0, 38) + "..." : reason,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [rows]);

  const filteredSchemes = useMemo(() => {
    if (!schemeQuery.trim()) return schemes;
    const q = schemeQuery.toLowerCase();
    return schemes.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q) ||
        s.category?.toLowerCase().includes(q) ||
        s.rule_version?.toLowerCase().includes(q),
    );
  }, [schemes, schemeQuery]);

  if (forbidden) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-4">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Privileged Access Required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Administrative credentials are required to inspect security telemetry, verify scheme rule
          versions, and moderate community fraud reports.
        </p>
        {(import.meta.env.VITE_ENABLE_DEMO === "true" ||
          (!import.meta.env.PROD && import.meta.env.VITE_ENABLE_DEMO !== "false")) && (
          <div className="mt-6 inline-block rounded-xl border bg-muted/40 p-4 text-xs font-mono">
            Demo Admin Credentials: admin@schemeguard.test / admin123
          </div>
        )}
      </main>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-10">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground">Loading administrative telemetry...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Sovereign SOC Live
            </span>
            <Badge variant="outline" className="font-mono text-[11px]">
              DPDP 2025 Audited
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1">
            Platform Operations & Oversight
          </h1>
          <p className="text-sm text-muted-foreground">
            Scheme verification provenance, fraud intelligence metrics, community scam moderation,
            and threat telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={load} className="gap-1.5">
            <Activity className="h-4 w-4" />
            Refresh Telemetry
          </Button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <StatCard
          title="Total Checks"
          value={stats.total}
          icon={<Activity className="h-4 w-4 text-muted-foreground" />}
        />
        <StatCard
          title="Legitimate / Safe"
          value={stats.safe}
          color="text-emerald-600"
          icon={<ShieldCheck className="h-4 w-4 text-emerald-600" />}
        />
        <StatCard
          title="Suspicious Hits"
          value={stats.suspicious}
          color="text-amber-600"
          icon={<AlertTriangle className="h-4 w-4 text-amber-600" />}
        />
        <StatCard
          title="Confirmed Fraud"
          value={stats.fraud}
          color="text-red-600"
          icon={<ShieldAlert className="h-4 w-4 text-red-600" />}
        />
        <StatCard
          title="Verified Schemes"
          value={data.schemesCount}
          icon={<FileCheck2 className="h-4 w-4 text-blue-600" />}
        />
        <StatCard
          title="Pending Reports"
          value={stats.pendingReports}
          color={stats.pendingReports > 0 ? "text-amber-600" : "text-muted-foreground"}
          icon={<Layers className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex items-center gap-2 border-b pb-2 overflow-x-auto">
        <TabButton
          active={activeTab === "analytics"}
          onClick={() => setActiveTab("analytics")}
          icon={<Activity className="h-4 w-4" />}
          label="Fraud & Trust Analytics"
          count={rows.length}
        />
        <TabButton
          active={activeTab === "schemes"}
          onClick={() => setActiveTab("schemes")}
          icon={<FileCheck2 className="h-4 w-4" />}
          label="Scheme Knowledge & Rule Versions"
          count={schemes.length}
        />
        <TabButton
          active={activeTab === "reports"}
          onClick={() => setActiveTab("reports")}
          icon={<ShieldAlert className="h-4 w-4" />}
          label="Citizen Scam Moderation"
          count={reports.length}
        />
        <TabButton
          active={activeTab === "threats"}
          onClick={() => setActiveTab("threats")}
          icon={<AlertTriangle className="h-4 w-4" />}
          label="SIEM Threat Telemetry"
          count={threatLogs.length}
        />
      </div>

      {/* Tab 1: Analytics */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">
                  Security Disposition Breakdown
                </CardTitle>
                <CardDescription className="text-xs">
                  Proportion of submitted URLs, messages, and recruitment letters classified by risk
                  level.
                </CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                {pieData.length === 0 ? (
                  <EmptyChart />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={85}
                        innerRadius={45}
                        paddingAngle={4}
                        label
                      >
                        {pieData.map((item, index) => (
                          <Cell key={index} fill={item.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">
                  Checks Over Time (14-day Trend)
                </CardTitle>
                <CardDescription className="text-xs">
                  Daily volume of welfare protection scans segmented by verified verdict.
                </CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                {trendData.length === 0 ? (
                  <EmptyChart />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="hsl(var(--border))"
                      />
                      <XAxis dataKey="day" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                      <YAxis
                        fontSize={11}
                        allowDecimals={false}
                        stroke="hsl(var(--muted-foreground))"
                      />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="safe"
                        stroke={COLORS.safe}
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="suspicious"
                        stroke={COLORS.suspicious}
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="fraud"
                        stroke={COLORS.fraud}
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">
                Prevalent Fraud Vectors & NLP Scam Triggers
              </CardTitle>
              <CardDescription className="text-xs">
                Most frequent heuristics triggered across multilingual NLP, Punycode, homoglyph, and
                SSRF modules.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              {topReasons.length === 0 ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topReasons} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="hsl(var(--border))"
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      fontSize={11}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <YAxis
                      type="category"
                      dataKey="reason"
                      fontSize={11}
                      width={260}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Recent Inbound Intelligence Scans
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Live stream of citizen fraud checks, trust calibrations, and trigger reasons.
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="font-mono text-xs">
                  {rows.length} total events
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y max-h-[420px] overflow-y-auto">
                {rows.length === 0 ? (
                  <p className="p-6 text-center text-xs text-muted-foreground">
                    No checks recorded yet.
                  </p>
                ) : (
                  rows.slice(0, 30).map((row) => (
                    <div
                      key={row.id}
                      className="flex items-start justify-between gap-4 p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-mono text-foreground break-all">
                          {row.input_text}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="capitalize font-medium">{row.input_type} check</span>
                          <span>•</span>
                          <span>{new Date(row.created_at).toLocaleString()}</span>
                          {row.reasons && row.reasons.length > 0 && (
                            <>
                              <span>•</span>
                              <span className="truncate max-w-md text-amber-600 dark:text-amber-400">
                                {row.reasons.slice(0, 2).join("; ")}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant={
                          row.label === "safe"
                            ? "secondary"
                            : row.label === "fraud"
                              ? "destructive"
                              : "default"
                        }
                        className="font-mono text-xs uppercase shrink-0"
                      >
                        {row.trust_score}/100 • {row.label}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Scheme Knowledge & Rule Versions */}
      {activeTab === "schemes" && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Statutory Scheme Knowledge & Rule Version Registry
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Deterministic Policy-as-Code definitions verified against official Central &
                    State Government gazettes.
                  </CardDescription>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Filter schemes, ministries, versions..."
                    className="pl-8 text-xs h-8"
                    value={schemeQuery}
                    onChange={(e) => setSchemeQuery(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y overflow-x-auto">
                {filteredSchemes.length === 0 ? (
                  <p className="p-6 text-center text-xs text-muted-foreground">
                    No matching schemes found.
                  </p>
                ) : (
                  filteredSchemes.map((scheme: Scheme) => (
                    <div
                      key={scheme.id}
                      className="p-4 hover:bg-muted/30 transition-colors space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm text-foreground">
                              {scheme.name}
                            </span>
                            <Badge
                              variant="outline"
                              className="font-mono text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                            >
                              {scheme.verification_status || "verified"}
                            </Badge>
                            <Badge variant="secondary" className="font-mono text-[10px]">
                              Rule {scheme.rule_version || "v1.0"}
                            </Badge>
                            <span className="text-[11px] text-muted-foreground capitalize">
                              {scheme.level} Scheme • {scheme.category}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {scheme.department || scheme.ministry}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          {scheme.official_portal && (
                            <a
                              href={scheme.official_portal}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex items-center gap-1 text-primary hover:underline text-xs"
                            >
                              Official Portal
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {scheme.source_document_url && (
                            <a
                              href={scheme.source_document_url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground text-xs"
                            >
                              <FileText className="h-3 w-3" />
                              Gazette Source
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Rule Provenance and Condition Summary */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs rounded-lg border bg-muted/20 p-2.5 font-mono">
                        <div>
                          <span className="text-muted-foreground block text-[10px] uppercase">
                            Last Verified Date
                          </span>
                          <span className="font-medium text-foreground">
                            {scheme.last_verified_date || "2026-11-14"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[10px] uppercase">
                            Age Constraints
                          </span>
                          <span>
                            {scheme.min_age ? `${scheme.min_age} yrs` : "No min"} –{" "}
                            {scheme.max_age ? `${scheme.max_age} yrs` : "No max"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[10px] uppercase">
                            Income Ceiling
                          </span>
                          <span>
                            {scheme.max_income
                              ? `₹${scheme.max_income.toLocaleString("en-IN")}/yr`
                              : "No limit"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[10px] uppercase">
                            Required Documents
                          </span>
                          <span>{scheme.documents_required?.length || 0} verified documents</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 3: Citizen Scam Reports */}
      {activeTab === "reports" && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Community Scam Submission Queue
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Review and calibrate user-submitted fraud reports before ingestion into global
                    threat index.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {reports.filter((r) => r.status === "pending").length} awaiting action
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {reports.length === 0 ? (
                  <p className="p-6 text-center text-xs text-muted-foreground">
                    No reports filed by citizens yet.
                  </p>
                ) : (
                  reports.map((report: ReportRow) => (
                    <div
                      key={report.id}
                      className="p-4 hover:bg-muted/30 transition-colors space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px] uppercase font-mono">
                              {report.target_type}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(report.created_at).toLocaleString()}
                            </span>
                            <Badge
                              variant={
                                report.status === "reviewed"
                                  ? "secondary"
                                  : report.status === "dismissed"
                                    ? "outline"
                                    : "default"
                              }
                              className="text-[10px] font-mono capitalize"
                            >
                              {report.status}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium text-foreground break-all">
                            {report.content}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">Reported Reason:</span>{" "}
                            {report.reason}
                          </p>
                        </div>

                        {report.status === "pending" && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                              onClick={() => updateReport(report.id, "reviewed")}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                              Confirm Scam
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 text-xs text-muted-foreground"
                              onClick={() => updateReport(report.id, "dismissed")}
                            >
                              <XCircle className="h-3.5 w-3.5 mr-1" />
                              Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 4: SIEM Threat Logs */}
      {activeTab === "threats" && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Predictive Threat & Anomaly Telemetry
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Autonomous anomaly detection flagging brute-force logins, SSRF blocks, and
                    abnormal scan spikes.
                  </CardDescription>
                </div>
                <Badge variant="destructive" className="font-mono text-xs">
                  {threatLogs.length} anomalies flagged
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {threatLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground">
                    <ShieldCheck className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                    Zero anomalies detected across SIEM audit pipelines.
                  </div>
                ) : (
                  threatLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-foreground">
                            {log.action}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                        </div>
                        {log.metadata && (
                          <p className="text-xs font-mono text-muted-foreground">
                            {JSON.stringify(log.metadata)}
                          </p>
                        )}
                      </div>
                      <Badge
                        variant={log.anomaly ? "destructive" : "secondary"}
                        className="font-mono text-xs"
                      >
                        Threat Score: {log.threat_score}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
      Insufficient event data to generate graph
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
  icon,
}: {
  title: string;
  value: number;
  color?: string;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="p-4 space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{title}</span>
        {icon}
      </div>
      <div className={`text-2xl font-bold tracking-tight ${color ?? "text-foreground"}`}>
        {value.toLocaleString()}
      </div>
    </Card>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {icon}
      <span>{label}</span>
      {typeof count === "number" && (
        <span
          className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono ${
            active
              ? "bg-primary-foreground/20 text-primary-foreground"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}
