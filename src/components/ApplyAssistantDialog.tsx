import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api, type ApplicationGuide } from "@/lib/api";
import { toast } from "sonner";
import {
  FileText,
  ExternalLink,
  Copy,
  CheckCircle2,
  Lightbulb,
  ShieldCheck,
  Check,
} from "lucide-react";

export function ApplyAssistantDialog({
  schemeId,
  schemeName,
}: {
  schemeId: string;
  schemeName: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [data, setData] = useState<ApplicationGuide | null>(null);

  async function run() {
    if (data) return;
    setLoading(true);
    try {
      const guide = await api.applicationGuide(schemeId);
      setData(guide);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate application guide");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!data?.coverLetter) return;
    navigator.clipboard.writeText(data.coverLetter);
    setCopied(true);
    toast.success("Application draft note copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) run();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 text-xs">
          <FileText className="h-3.5 w-3.5" />
          <span>How to apply</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader className="border-b pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FileText className="h-4 w-4" />
            </span>
            <div>
              <DialogTitle className="text-base font-bold">
                Application Guide: {schemeName}
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Official statutory workflow and document submission roadmap.
              </p>
            </div>
          </div>
        </DialogHeader>

        {loading && (
          <div className="py-12 text-center space-y-3">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-xs text-muted-foreground">
              Retrieving verified application guidelines and statutory checklists...
            </p>
          </div>
        )}

        {data && (
          <div className="space-y-6 pt-2 text-sm">
            {/* Official Portal Verification Alert */}
            {data.officialLink && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs text-emerald-800 dark:text-emerald-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    Official Portal Verified: Never submit fees on non-governmental portals.
                  </span>
                </div>
                <a
                  href={data.officialLink}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300 hover:underline shrink-0 ml-2"
                >
                  Visit Portal <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            {/* Application Roadmap Steps */}
            {data.steps.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">
                  Application Roadmap ({data.steps.length} Steps)
                </h4>
                <div className="space-y-2">
                  {data.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 rounded-xl border bg-muted/20 p-3 text-xs leading-relaxed"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                        {idx + 1}
                      </span>
                      <span className="text-foreground pt-0.5">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Required Documents Checklist */}
            {data.documents.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">
                  Documents to Gather ({data.documents.length})
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {data.documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg border bg-card p-2.5 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="text-foreground font-medium">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Practical Advice & Tips */}
            {data.tips.length > 0 && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-semibold text-xs">
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Important Citizen Tips & Best Practices</span>
                </div>
                <ul className="space-y-1.5 pl-5 text-xs text-muted-foreground list-disc">
                  {data.tips.map((tip, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Draft Application Cover Letter */}
            {data.coverLetter && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">
                    Draft Application Statement / Representation Note
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={handleCopy}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy Statement
                      </>
                    )}
                  </Button>
                </div>
                <pre className="whitespace-pre-wrap rounded-xl border bg-muted/40 p-3.5 text-xs font-mono text-muted-foreground leading-relaxed">
                  {data.coverLetter}
                </pre>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
