import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { api, type AdminDashboard, type FraudHistoryRow, type ReportRow } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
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
  head: () => ({ meta: [{ title: "Admin - SchemeGuard" }] }),
  component: AdminPage,
});

const COLORS = { safe: "#16a34a", suspicious: "#f59e0b", fraud: "#dc2626" };

function AdminPage() {
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [forbidden, setForbidden] = useState(false);

  async function load() {
    try {
      const dashboard = await api.adminDashboard();
      setData(dashboard);
      setForbidden(false);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Admin access")) {
        setForbidden(true);
      } else {
        toast.error(error instanceof Error ? error.message : "Admin dashboard failed");
      }
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateReport(id: string, status: string) {
    try {
      await api.updateReport(id, status);
      toast.success(`Marked ${status}`);
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update report");
    }
  }

  const rows = useMemo(() => data?.fraudChecks ?? [], [data?.fraudChecks]);
  const reports = useMemo(() => data?.reports ?? [], [data?.reports]);

  const stats = useMemo(
    () => ({
      total: rows.length,
      safe: rows.filter((row) => row.label === "safe").length,
      suspicious: rows.filter((row) => row.label === "suspicious").length,
      fraud: rows.filter((row) => row.label === "fraud").length,
      avgTrust: rows.length
        ? Math.round(rows.reduce((sum, row) => sum + row.trust_score, 0) / rows.length)
        : 0,
    }),
    [rows],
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
      if (row.label === "safe" || row.label === "suspicious" || row.label === "fraud")
        bucket[row.label] += 1;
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
        reason: reason.length > 42 ? reason.slice(0, 40) + "..." : reason,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [rows]);

  if (forbidden) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Admin access required</h1>
        <p className="mt-2 text-muted-foreground">
          Use the seeded admin account for the full dashboard: admin@schemeguard.test / admin123.
        </p>
      </main>
    );
  }

  if (!data)
    return <div className="p-10 text-center text-sm text-muted-foreground">Loading...</div>;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <p className="text-sm text-muted-foreground">
        Analytics across fraud checks, reports, schemes, users, and threat logs.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total checks" value={stats.total} />
        <StatCard title="Safe" value={stats.safe} color="text-green-600" />
        <StatCard title="Suspicious" value={stats.suspicious} color="text-amber-600" />
        <StatCard title="Fraud" value={stats.fraud} color="text-red-600" />
        <StatCard title="Avg trust" value={stats.avgTrust} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard title="Schemes in database" value={data.schemesCount} />
        <StatCard title="Registered users" value={data.usersCount} />
        <StatCard title="Threat logs" value={data.threatLogs.length} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Fraud vs safe distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {pieData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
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
          <CardHeader>
            <CardTitle>Checks over time</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {trendData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" fontSize={11} />
                  <YAxis fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="safe" stroke={COLORS.safe} strokeWidth={2} />
                  <Line
                    type="monotone"
                    dataKey="suspicious"
                    stroke={COLORS.suspicious}
                    strokeWidth={2}
                  />
                  <Line type="monotone" dataKey="fraud" stroke={COLORS.fraud} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Most common fraud signals</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          {topReasons.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topReasons} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} fontSize={11} />
                <YAxis type="category" dataKey="reason" fontSize={11} width={220} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <RecentChecks rows={rows} />
      <ReportsTable reports={reports} updateReport={updateReport} />
      <ThreatLogs logs={data.threatLogs} />
    </main>
  );
}

function EmptyChart() {
  return <p className="pt-16 text-center text-sm text-muted-foreground">No data yet.</p>;
}

function RecentChecks({ rows }: { rows: FraudHistoryRow[] }) {
  return (
    <>
      <h2 className="mt-8 text-xl font-semibold">Recent fraud checks</h2>
      <div className="mt-3 space-y-2">
        {rows.slice(0, 30).map((row) => (
          <div
            key={row.id}
            className="flex items-start justify-between gap-3 rounded-md border bg-card p-3"
          >
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm">{row.input_text}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(row.created_at).toLocaleString()}
              </p>
            </div>
            <Badge
              variant={
                row.label === "safe"
                  ? "secondary"
                  : row.label === "fraud"
                    ? "destructive"
                    : "default"
              }
            >
              {row.trust_score} - {row.label}
            </Badge>
          </div>
        ))}
      </div>
    </>
  );
}

function ReportsTable({
  reports,
  updateReport,
}: {
  reports: ReportRow[];
  updateReport: (id: string, status: string) => void;
}) {
  return (
    <>
      <h2 className="mt-10 text-xl font-semibold">
        Community reports ({reports.filter((report) => report.status === "pending").length} pending)
      </h2>
      <div className="mt-3 space-y-2">
        {reports.length === 0 && (
          <p className="text-sm text-muted-foreground">No reports submitted yet.</p>
        )}
        {reports.map((report) => (
          <div key={report.id} className="rounded-md border bg-card p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">
                  {report.target_type} - {new Date(report.created_at).toLocaleString()}
                </p>
                <p className="mt-1 text-sm">{report.content}</p>
                <p className="text-xs text-muted-foreground">Reason: {report.reason}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge
                  variant={
                    report.status === "reviewed"
                      ? "secondary"
                      : report.status === "dismissed"
                        ? "outline"
                        : "default"
                  }
                >
                  {report.status}
                </Badge>
                {report.status === "pending" && (
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateReport(report.id, "reviewed")}
                    >
                      Confirm
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => updateReport(report.id, "dismissed")}
                    >
                      Dismiss
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function ThreatLogs({ logs }: { logs: AdminDashboard["threatLogs"] }) {
  return (
    <>
      <h2 className="mt-10 text-xl font-semibold">Predictive threat logs</h2>
      <div className="mt-3 space-y-2">
        {logs.length === 0 && (
          <p className="text-sm text-muted-foreground">No anomalies detected yet.</p>
        )}
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex items-center justify-between rounded-md border bg-card p-3 text-sm"
          >
            <span>
              {log.action} - {new Date(log.created_at).toLocaleString()}
            </span>
            <Badge variant={log.anomaly ? "destructive" : "secondary"}>
              Threat {log.threat_score}
            </Badge>
          </div>
        ))}
      </div>
    </>
  );
}

function StatCard({ title, value, color }: { title: string; value: number; color?: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className={`text-sm ${color ?? "text-muted-foreground"}`}>{title}</CardTitle>
      </CardHeader>
      <CardContent className={`text-2xl font-bold ${color ?? ""}`}>{value}</CardContent>
    </Card>
  );
}
