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
import { FileText, ExternalLink, Copy } from "lucide-react";

export function ApplyAssistantDialog({
  schemeId,
  schemeName,
}: {
  schemeId: string;
  schemeName: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ApplicationGuide | null>(null);

  async function run() {
    if (data) return;
    setLoading(true);
    try {
      const guide = await api.applicationGuide(schemeId);
      setData(guide);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate guide");
    } finally {
      setLoading(false);
    }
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
        <Button variant="outline" size="sm">
          <FileText className="mr-1 h-3 w-3" /> How to apply
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Apply to {schemeName}</DialogTitle>
        </DialogHeader>
        {loading && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Generating personalized guide...
          </p>
        )}
        {data && (
          <div className="space-y-5 text-sm">
            {data.officialLink && (
              <a
                href={data.officialLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                Official portal <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {data.steps.length > 0 && (
              <div>
                <h4 className="mb-2 font-semibold">Steps</h4>
                <ol className="list-decimal space-y-1 pl-5">
                  {data.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            )}
            {data.documents.length > 0 && (
              <div>
                <h4 className="mb-2 font-semibold">Documents to prepare</h4>
                <ul className="list-disc space-y-1 pl-5">
                  {data.documents.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
            {data.tips.length > 0 && (
              <div>
                <h4 className="mb-2 font-semibold">Tips</h4>
                <ul className="list-disc space-y-1 pl-5">
                  {data.tips.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
            {data.coverLetter && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="font-semibold">Draft application note</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(data.coverLetter);
                      toast.success("Copied");
                    }}
                  >
                    <Copy className="mr-1 h-3 w-3" /> Copy
                  </Button>
                </div>
                <pre className="whitespace-pre-wrap rounded-md bg-muted p-3 text-xs">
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
