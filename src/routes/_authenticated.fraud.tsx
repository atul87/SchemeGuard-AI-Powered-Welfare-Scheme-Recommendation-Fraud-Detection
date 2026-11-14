import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api, type FraudHistoryRow, type FraudResult } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Mic,
  Loader2,
  AlertTriangle,
  FileCheck2,
  CheckCircle2,
  ExternalLink,
  History,
  Lock,
  Globe2,
  Briefcase,
  MessageSquareWarning,
  Hash,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/fraud")({
  head: () => ({ meta: [{ title: "Cyber Fraud & Trust Scanner - SchemeGuard" }] }),
  component: FraudPage,
});

const INPUT_TYPES = [
  {
    value: "scheme",
    label: "Scheme / Message",
    icon: MessageSquareWarning,
    desc: "SMS alerts, forwards & WhatsApp notices",
  },
  {
    value: "url",
    label: "Web Portal / Link",
    icon: Globe2,
    desc: "Punycode, look-alikes & shortened URLs",
  },
  {
    value: "job",
    label: "Recruitment / Offer",
    icon: Briefcase,
    desc: "Appointment letters & work-from-home offers",
  },
  {
    value: "file",
    label: "Document Inspection",
    icon: FileCheck2,
    desc: "PDFs, notices, and SHA-256 integrity",
  },
];

function TrustMeter({ score, label }: { score: number; label: string }) {
  const color = label === "safe" ? "#059669" : label === "suspicious" ? "#d97706" : "#dc2626";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-muted-foreground uppercase tracking-wider font-mono">
          Calibrated Trust Calibration
        </span>
        <span style={{ color }} className="text-xl font-black font-mono">
          {score}/100
        </span>
      </div>
      <div className="h-3 rounded-full bg-muted overflow-hidden p-0.5 border">
        <div
          className="h-full rounded-full transition-[width] duration-700 shadow-xs"
          style={{ width: `${score}%`, background: color }}
        />
      </div>
      <div className="flex justify-between text-[10px] font-mono font-bold text-muted-foreground uppercase">
        <span className="text-destructive">High Risk (0-39)</span>
        <span className="text-amber-600">Suspicious (40-74)</span>
        <span className="text-emerald-600">Safe (75-100)</span>
      </div>
    </div>
  );
}

function FraudPage() {
  const [inputType, setInputType] = useState("scheme");
  const [text, setText] = useState("");
  const [fileMeta, setFileMeta] = useState<{
    name: string;
    size: number;
    mimeType: string;
    base64Content?: string;
  } | null>(null);
  const [result, setResult] = useState<FraudResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<FraudHistoryRow[]>([]);

  async function loadHistory() {
    try {
      const { checks } = await api.fraudHistory(10);
      setHistory(checks);
    } catch {
      // Ignored
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File exceeds maximum allowed size of 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      setFileMeta({
        name: file.name,
        size: file.size,
        mimeType: file.type || "application/octet-stream",
        base64Content: base64,
      });
      if (!text.trim()) {
        setText(`File audit inspection: ${file.name} (${Math.round(file.size / 1024)} KB)`);
      }
    };
    reader.readAsDataURL(file);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (text.trim().length < 5) {
      return toast.error("Please enter at least 5 characters to analyze.");
    }
    setLoading(true);
    try {
      const response = await api.checkFraud({
        text,
        inputType,
        fileMeta: inputType === "file" ? fileMeta : null,
      });
      setResult(response);
      loadHistory();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Security analysis failed.");
    } finally {
      setLoading(false);
    }
  }

  const meta =
    result &&
    (result.label === "safe"
      ? {
          Icon: ShieldCheck,
          color: "text-emerald-600",
          bgCard: "border-emerald-200/80 bg-emerald-50/40 dark:bg-emerald-950/20",
          label: "VERIFIED SAFE / LOW RISK",
          subtitle:
            "No known scam signatures, deceptive look-alikes, or malicious domain patterns found.",
        }
      : result.label === "suspicious"
        ? {
            Icon: ShieldAlert,
            color: "text-amber-600",
            bgCard: "border-amber-200/80 bg-amber-50/40 dark:bg-amber-950/20",
            label: "SUSPICIOUS / PROCEED WITH CAUTION",
            subtitle:
              "Unverified domains, shortened links, or irregular urgency keywords detected.",
          }
        : {
            Icon: ShieldX,
            color: "text-destructive",
            bgCard: "border-destructive/30 bg-destructive/10 dark:bg-destructive/20",
            label: "HIGH RISK / LIKELY SCAM",
            subtitle:
              "Severe warning: Indicators of advance-fee fraud, homoglyph spoofing, or credential harvesting.",
          });

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b pb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-bold text-primary mb-2">
          <ShieldCheck className="h-3.5 w-3.5" />
          Multi-Layer Cyber Defense Engine
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Cyber Fraud & Scam Intelligence Scanner
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-2xl leading-relaxed">
          Screen suspicious URLs, SMS texts, and WhatsApp messages with SSRF protection, Punycode
          detection, Levenshtein distance analysis, and multilingual scam NLP.
        </p>
      </div>

      {/* Target Type Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {INPUT_TYPES.map(({ value, label, icon: Icon, desc }) => (
          <button
            key={value}
            type="button"
            onClick={() => setInputType(value)}
            className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-colors ${
              inputType === value
                ? "border-primary bg-primary/10 text-primary shadow-xs"
                : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Icon className="h-4 w-4" />
              {inputType === value && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
            </div>
            <div>
              <span className="text-xs font-bold text-foreground block leading-tight">{label}</span>
              <span className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{desc}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Analysis Form */}
      <div className="rounded-2xl border bg-card shadow-xs p-6 space-y-4">
        <form onSubmit={onSubmit} className="space-y-4">
          {inputType === "file" && (
            <div className="rounded-xl border border-dashed p-5 bg-muted/20 text-center space-y-2">
              <FileCheck2 className="h-8 w-8 text-primary mx-auto" />
              <div className="text-xs">
                <Label
                  htmlFor="file-upload"
                  className="font-bold text-primary cursor-pointer hover:underline"
                >
                  Click to select document or image (PDF, PNG, JPG)
                </Label>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".pdf,image/png,image/jpeg"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <p className="text-[10px] text-muted-foreground mt-1">
                  Computes authentic SHA-256 hash and verifies magic bytes. Max 5 MB.
                </p>
              </div>
              {fileMeta && (
                <div className="inline-flex items-center gap-2 rounded-lg bg-card border px-3 py-1.5 text-xs font-mono font-medium text-foreground">
                  <Hash className="h-3 w-3 text-muted-foreground" />
                  <span>{fileMeta.name}</span>
                  <span className="text-muted-foreground font-normal">
                    ({Math.round(fileMeta.size / 1024)} KB)
                  </span>
                </div>
              )}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Content or Link to Inspect
              </Label>
              <div className="flex items-center gap-1.5">
                <Lock className="h-3 w-3 text-emerald-600" />
                <span className="text-[10px] text-muted-foreground">DPDP Safe</span>
              </div>
            </div>

            <Textarea
              rows={4}
              placeholder="Paste SMS, WhatsApp forward, suspicious link, or job recruitment letter…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={4000}
              className="rounded-xl resize-none text-xs leading-relaxed"
            />

            {/* Quick Test Scenarios */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase mr-1">
                Demo Scenarios:
              </span>
              <button
                type="button"
                onClick={() => {
                  setInputType("url");
                  setText("Check official PM-KISAN installment status on https://pmkisan.gov.in");
                }}
                className="rounded-md border bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-foreground hover:bg-muted transition-colors"
              >
                Authentic Gov Portal (.gov.in)
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputType("url");
                  setText(
                    "Verify registration on https://xn--pmkisan-e3a.com/apply for immediate payment",
                  );
                }}
                className="rounded-md border bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-foreground hover:bg-muted transition-colors"
              >
                Punycode Spoof (xn--)
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputType("scheme");
                  setText(
                    "Congratulations! Aapko Sarkar ki taraf se Rs 50,000 approve hua hai. Registration fee Rs 500 turant UPI se bhejo.",
                  );
                }}
                className="rounded-md border bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-foreground hover:bg-muted transition-colors"
              >
                Advance-Fee Scam (UPI)
              </button>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl h-11 text-xs font-bold"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  Running Cyber Defense Pipeline…
                </>
              ) : (
                "Run Security Analysis"
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="rounded-xl h-11 px-4 text-xs font-semibold"
              onClick={() => {
                const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
                if (!SpeechRec) return toast.error("Voice input is not supported in this browser.");
                const rec = new SpeechRec();
                rec.lang = "en-IN";
                rec.onresult = (e) => {
                  const transcript = e.results[0][0].transcript;
                  setText((prev) => (prev ? `${prev} ` : "") + transcript);
                };
                rec.start();
                toast.info("Listening… speak now.");
              }}
            >
              <Mic className="h-4 w-4 mr-1 text-primary" /> Voice
            </Button>
          </div>
        </form>
      </div>

      {/* Detailed Citizen-Friendly Security Report */}
      {result && meta && (
        <div className={`rounded-2xl border-2 ${meta.bgCard} p-6 shadow-xs space-y-6`}>
          <div className="flex items-start justify-between gap-4 border-b pb-4 border-border/40">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-2xl bg-card border shadow-xs">
                <meta.Icon className={`h-8 w-8 ${meta.color}`} />
              </div>
              <div>
                <Badge
                  variant="outline"
                  className={`text-xs font-bold uppercase tracking-wider mb-1 ${meta.color}`}
                >
                  {meta.label}
                </Badge>
                <p className="text-xs text-muted-foreground">{meta.subtitle}</p>
              </div>
            </div>
          </div>

          {/* Calibrated Trust Meter */}
          <TrustMeter score={result.trustScore} label={result.label} />

          {/* Evidence Breakdown */}
          {result.reasons.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground block font-mono">
                Detected Heuristics & Evidence
              </span>
              <ul className="space-y-1.5">
                {result.reasons.map((r, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* File Hash Inspection Verification */}
          {result.file_inspection && (
            <div className="space-y-1 border-t pt-3">
              <span className="text-[10px] font-mono font-bold uppercase text-muted-foreground block">
                Cryptographic File Inspection
              </span>
              <div className="p-2.5 rounded-xl border bg-card/60 font-mono text-xs flex items-center justify-between">
                <span className="text-muted-foreground">SHA-256 Digest:</span>
                <span className="font-bold text-foreground truncate max-w-sm">
                  {result.file_inspection.sha256 || result.file_inspection.sha256_hash}
                </span>
              </div>
            </div>
          )}

          {/* URL Detailed Inspection */}
          {result.url_details && result.url_details.length > 0 && (
            <div className="space-y-2 border-t pt-3">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground block font-mono">
                URL Domain Intelligence
              </span>
              <div className="space-y-2">
                {result.url_details.map((u, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-card border p-3.5 text-xs space-y-1.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-foreground truncate">
                        {u.hostname}
                      </span>
                      {u.is_authentic_gov ? (
                        <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px] font-mono">
                          Authentic *.gov.in
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[10px] text-destructive border-destructive/30 font-mono"
                        >
                          Unverified Domain
                        </Badge>
                      )}
                    </div>
                    {u.signals.map((sig, sIdx) => (
                      <p
                        key={sIdx}
                        className="text-[11px] text-muted-foreground flex items-center gap-1.5"
                      >
                        <span className="text-destructive font-bold">•</span>
                        <span>{sig.reason}</span>
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Precautions */}
          {result.recommended_precautions && result.recommended_precautions.length > 0 && (
            <div className="rounded-xl bg-card border p-4 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Recommended Precautions for Citizens
              </span>
              <ul className="space-y-1 pl-1">
                {result.recommended_precautions.map((prec, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                    <span className="font-bold text-primary">•</span>
                    <span>{prec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Recent History Table */}
      {history.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">
              Your Recent Inspection Stream
            </h2>
          </div>
          <div className="rounded-2xl border bg-card divide-y overflow-hidden shadow-xs">
            {history.map((row) => (
              <div key={row.id} className="p-3.5 flex items-center justify-between gap-4 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate text-foreground">{row.input_text}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {new Date(row.created_at).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono font-bold text-xs">{row.trust_score}/100</span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] uppercase font-bold font-mono ${
                      row.label === "safe"
                        ? "text-emerald-700 border-emerald-300 bg-emerald-50"
                        : row.label === "suspicious"
                          ? "text-amber-700 border-amber-300 bg-amber-50"
                          : "text-red-700 border-red-300 bg-red-50"
                    }`}
                  >
                    {row.label}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
