import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api, type FraudHistoryRow, type FraudResult } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ShieldCheck, ShieldAlert, ShieldX, Mic, Loader2, History, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/fraud")({
  head: () => ({ meta: [{ title: "Fraud Check - SchemeGuard" }] }),
  component: FraudPage,
});

const INPUT_TYPES = [
  { value: "scheme", label: "Scheme / SMS text", icon: "📄" },
  { value: "url", label: "URL / Link", icon: "🔗" },
  { value: "job", label: "Job / Internship offer", icon: "💼" },
  { value: "video", label: "Video verification", icon: "🎥" },
];

function TrustMeter({ score, label }: { score: number; label: string }) {
  const color =
    label === "safe" ? "#16a34a" : label === "suspicious" ? "#d97706" : "#dc2626";
  const pct = score;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-medium">
        <span className="text-muted-foreground">Trust Score</span>
        <span style={{ color }} className="text-lg font-bold">
          {score}/100
        </span>
      </div>
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Fraud</span>
        <span>Suspicious</span>
        <span>Safe</span>
      </div>
    </div>
  );
}

function FraudPage() {
  const [inputType, setInputType] = useState("scheme");
  const [text, setText] = useState("");
  const [livenessConfidence, setLivenessConfidence] = useState("78");
  const [result, setResult] = useState<FraudResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<FraudHistoryRow[]>([]);

  async function loadHistory() {
    const { checks } = await api.fraudHistory(10);
    setHistory(checks);
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (text.trim().length < 5) return toast.error("Enter at least 5 characters");
    setLoading(true);
    try {
      const mediaMeta =
        inputType === "video" ? { livenessConfidence: Number(livenessConfidence) } : undefined;
      const response = await api.checkFraud({ text, inputType, mediaMeta });
      setResult(response);
      loadHistory();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Check failed");
    } finally {
      setLoading(false);
    }
  }

  const meta =
    result &&
    (result.label === "safe"
      ? {
          Icon: ShieldCheck,
          color: "text-green-600",
          bgCard: "border-green-200 bg-green-50/50 dark:bg-green-950/20",
          label: "Safe",
          subtitle: "No significant threats detected.",
        }
      : result.label === "suspicious"
        ? {
            Icon: ShieldAlert,
            color: "text-amber-600",
            bgCard: "border-amber-200 bg-amber-50/50 dark:bg-amber-950/20",
            label: "Suspicious",
            subtitle: "Proceed with caution.",
          }
        : {
            Icon: ShieldX,
            color: "text-red-600",
            bgCard: "border-red-200 bg-red-50/50 dark:bg-red-950/20",
            label: "Fraud",
            subtitle: "High risk — do not interact.",
          });

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Fraud Check</h1>
        </div>
        <p className="text-muted-foreground">
          Paste scheme messages, phishing links, job offers, or video verification notes to get an AI trust score.
        </p>
      </div>

      {/* Input type selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {INPUT_TYPES.map(({ value, label, icon }) => (
          <button
            key={value}
            onClick={() => setInputType(value)}
            type="button"
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition-all ${
              inputType === value
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-accent"
            }`}
          >
            <span className="text-xl">{icon}</span>
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {inputType === "video" && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium mb-1.5 block">Upload Video (optional)</Label>
              <Input
                type="file"
                accept="video/*"
                className="rounded-xl cursor-pointer"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && !text.trim()) {
                    setText(`Video file: ${file.name}, size ${Math.round(file.size / 1024)} KB`);
                  }
                }}
              />
            </div>
            <div>
              <Label className="text-sm font-medium mb-1.5 block">
                Liveness Confidence: <span className="text-primary">{livenessConfidence}%</span>
              </Label>
              <input
                type="range"
                min={0}
                max={100}
                value={livenessConfidence}
                onChange={(e) => setLivenessConfidence(e.target.value)}
                className="w-full accent-primary mt-2"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0% (Fake)</span>
                <span>100% (Real)</span>
              </div>
            </div>
          </div>
        )}

        <div>
          <Label className="text-sm font-medium mb-1.5 block">Content to analyse</Label>
          <Textarea
            rows={6}
            placeholder="Paste text, suspicious link, job offer, etc. e.g. Congrats! Pay Rs. 499 fee at http://pm-kisan-help.xyz to claim your scheme..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={4000}
            className="rounded-xl resize-none"
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">{text.length}/4000</p>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={loading} className="flex-1 rounded-xl h-11 font-semibold">
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing…
              </span>
            ) : (
              "Check Now"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={() => {
              const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
              if (!SpeechRecognition) return toast.error("Voice input not supported here");
              const rec = new SpeechRecognition();
              rec.lang = "en-IN";
              rec.onresult = (event) =>
                setText(
                  (current) => (current ? current + " " : "") + event.results[0][0].transcript,
                );
              rec.start();
            }}
          >
            <Mic className="h-4 w-4 mr-1.5" /> Voice
          </Button>
        </div>
      </form>

      {/* Result */}
      {result && meta && (
        <Card className={`mt-6 rounded-2xl border-2 ${meta.bgCard}`}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <meta.Icon className={`h-8 w-8 ${meta.color}`} />
                <div>
                  <CardTitle className={`text-xl ${meta.color}`}>{meta.label}</CardTitle>
                  <p className="text-xs text-muted-foreground">{meta.subtitle}</p>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Trust meter */}
            <TrustMeter score={result.trustScore} label={result.label} />

            {/* Breakdown grid */}
            {result.breakdown && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Signal Breakdown</p>
                <div className="grid gap-2 sm:grid-cols-4 text-xs">
                  {Object.entries(result.breakdown).map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-xl border bg-white/60 dark:bg-white/5 p-3 space-y-1"
                    >
                      <p className="font-semibold capitalize text-foreground">{key}</p>
                      <p className={`capitalize font-medium ${
                        value.label === "fraud" ? "text-red-600" :
                        value.label === "suspicious" ? "text-amber-600" :
                        value.label === "safe" ? "text-green-600" : "text-muted-foreground"
                      }`}>
                        {value.label}
                      </p>
                      <p className="text-muted-foreground">{Math.round(value.confidence * 100)}% confidence</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reasons */}
            {result.reasons.length > 0 ? (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Detected Signals</p>
                <ul className="space-y-1.5">
                  {result.reasons.map((reason, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-amber-500 mt-0.5">⚠</span>
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No suspicious signals detected.</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* History */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <History className="h-4 w-4 text-muted-foreground" />
          Recent Checks
        </h2>
        <div className="space-y-2">
          {history.length === 0 && (
            <p className="text-sm text-muted-foreground">No previous checks.</p>
          )}
          {history.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3 hover:bg-accent/50 transition-colors"
            >
              <p className="flex-1 truncate text-sm">{item.input_text}</p>
              <Badge
                variant={
                  item.label === "safe"
                    ? "secondary"
                    : item.label === "fraud"
                      ? "destructive"
                      : "default"
                }
                className="shrink-0"
              >
                {item.trust_score} — {item.label}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
