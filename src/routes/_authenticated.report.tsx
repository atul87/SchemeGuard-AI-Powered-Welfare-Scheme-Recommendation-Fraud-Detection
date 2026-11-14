import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api, type ReportRow } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Flag,
  MessageSquareWarning,
  Link2,
  AlertOctagon,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/report")({
  head: () => ({ meta: [{ title: "Report - SchemeGuard" }] }),
  component: ReportPage,
});

const REPORT_TYPES = [
  {
    value: "message",
    label: "Suspicious Message / SMS",
    icon: MessageSquareWarning,
    color: "text-amber-600",
    bg: "bg-amber-50 dark:bg-amber-950/30",
  },
  {
    value: "url",
    label: "Fake / Phishing URL",
    icon: Link2,
    color: "text-blue-600",
    bg: "bg-blue-50 dark:bg-blue-950/30",
  },
  {
    value: "scheme",
    label: "Fake Scheme Name",
    icon: AlertOctagon,
    color: "text-red-600",
    bg: "bg-red-50 dark:bg-red-950/30",
  },
] as const;

function StatusBadge({ status }: { status: string }) {
  if (status === "reviewed")
    return (
      <Badge className="gap-1 bg-green-100 text-green-800 border-green-200 hover:bg-green-100">
        <CheckCircle2 className="h-3 w-3" /> Reviewed
      </Badge>
    );
  if (status === "dismissed")
    return (
      <Badge variant="outline" className="gap-1">
        <XCircle className="h-3 w-3" /> Dismissed
      </Badge>
    );
  return (
    <Badge variant="secondary" className="gap-1">
      <Clock className="h-3 w-3" /> Pending
    </Badge>
  );
}

function ReportPage() {
  const [targetType, setTargetType] = useState<"scheme" | "url" | "message">("message");
  const [content, setContent] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mine, setMine] = useState<ReportRow[]>([]);

  async function load() {
    const { reports } = await api.myReports(20);
    setMine(reports);
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (content.trim().length < 5 || reason.trim().length < 3) {
      return toast.error("Add more detail before submitting.");
    }
    setBusy(true);
    try {
      await api.submitReport({
        target_type: targetType,
        content: content.trim(),
        reason: reason.trim(),
      });
      setSubmitted(true);
      toast.success("Report submitted. Thank you for helping the community!");
      setContent("");
      setReason("");
      load();
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Report submission failed");
    } finally {
      setBusy(false);
    }
  }

  const selectedType = REPORT_TYPES.find((t) => t.value === targetType);

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
            <Flag className="h-5 w-5 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Report a Scam</h1>
        </div>
        <p className="text-muted-foreground">
          Help protect the community by flagging fake schemes, phishing links, or fraudulent
          messages.
        </p>
      </div>

      {/* Report type selector */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {REPORT_TYPES.map(({ value, label, icon: Icon, color, bg }) => (
          <button
            key={value}
            type="button"
            onClick={() => setTargetType(value)}
            className={`rounded-2xl border p-4 flex flex-col items-center gap-2 text-xs font-medium transition-all ${
              targetType === value
                ? `border-primary bg-primary/10 text-primary`
                : "border-border bg-card text-muted-foreground hover:bg-accent"
            }`}
          >
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center ${targetType === value ? "bg-primary/15" : bg}`}
            >
              <Icon className={`h-5 w-5 ${targetType === value ? "text-primary" : color}`} />
            </div>
            <span className="text-center leading-tight">{label}</span>
          </button>
        ))}
      </div>

      {/* Form */}
      <div className="rounded-2xl border bg-card p-6 space-y-5">
        <div className="flex items-center gap-2 text-sm font-medium">
          {selectedType && (
            <>
              <selectedType.icon className={`h-4 w-4 ${selectedType.color}`} />
              Reporting: {selectedType.label}
            </>
          )}
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label className="text-sm font-medium mb-1.5 block">Content</Label>
            <Textarea
              rows={4}
              placeholder="Paste the suspicious message, URL, or scheme name here…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={2000}
              className="rounded-xl resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1 text-right">{content.length}/2000</p>
          </div>

          <div>
            <Label className="text-sm font-medium mb-1.5 block">Why do you think it is fake?</Label>
            <Input
              placeholder="e.g. asked for Rs. 500 fee, unknown sender, look-alike link…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              className="rounded-xl"
            />
          </div>

          <Button type="submit" disabled={busy} className="w-full rounded-xl h-11 font-semibold">
            {busy ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting…
              </span>
            ) : submitted ? (
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> Report Submitted!
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Flag className="h-4 w-4" /> Submit Report
              </span>
            )}
          </Button>
        </form>
      </div>

      {/* My reports */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Your Reports</h2>
        {mine.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-8 text-center">
            <Flag className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-medium">No reports submitted yet.</p>
            <p className="text-xs text-muted-foreground mt-1">
              Use the form above to flag suspicious content.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {mine.map((report) => (
              <div
                key={report.id}
                className="rounded-xl border bg-card p-4 hover:bg-accent/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs capitalize">
                        {report.target_type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(report.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-sm truncate font-medium">{report.content}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Reason: {report.reason}</p>
                  </div>
                  <StatusBadge status={report.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
