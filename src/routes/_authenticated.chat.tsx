import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Send,
  Bot,
  User as UserIcon,
  Mic,
  Sparkles,
  Check,
  Award,
  FileText,
  ShieldAlert,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/chat")({
  head: () => ({ meta: [{ title: "Welfare Assistant - SchemeGuard" }] }),
  component: ChatPage,
});

type Msg = {
  role: "user" | "assistant";
  content: string;
  grounded_source?: string;
  scheme_id?: string;
  suggested_profile_patch?: Record<string, unknown> | null;
};

const STARTERS = [
  {
    text: "Which government schemes do I qualify for?",
    icon: Award,
    lang: "EN",
  },
  {
    text: "What documents are needed for Post-Matric Scholarship?",
    icon: FileText,
    lang: "EN",
  },
  {
    text: "Is this message fake: Pay Rs 499 fee to claim PM-KISAN?",
    icon: ShieldAlert,
    lang: "EN",
  },
  {
    text: "पीएम-किसान योजना के लिए क्या कागजात चाहिए?",
    icon: FileText,
    lang: "HI",
  },
  {
    text: "क्या सरकार किसी योजना के लिए पंजीकरण फीस मांगती है?",
    icon: ShieldAlert,
    lang: "HI",
  },
];

function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Namaste! I am your SchemeGuard Citizen Welfare Assistant. I provide verified answers grounded in official government guidelines. Ask me about scheme qualification, application steps, required documents, or paste suspicious messages to check for scams.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [appliedPatches, setAppliedPatches] = useState<Record<number, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean) return;
    const next: Msg[] = [...messages, { role: "user", content: clean }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const response = await api.chat(next.slice(-10));
      setMessages([
        ...next,
        {
          role: "assistant",
          content: response.reply || "(No response generated)",
          grounded_source: response.grounded_source,
          scheme_id: response.scheme_id,
          suggested_profile_patch: response.suggested_profile_patch,
        },
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Chat service unavailable");
      setMessages(next);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function applyProfilePatch(patch: Record<string, unknown>, msgIdx: number) {
    try {
      await api.updateProfile(patch);
      setAppliedPatches((prev) => ({ ...prev, [msgIdx]: true }));
      toast.success("Citizen demographics updated from conversation!");
    } catch {
      toast.error("Failed to update profile from conversation");
    }
  }

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return toast.error("Voice input is not supported in this browser");
    const rec = new SpeechRecognition();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ` : "") + transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
    setListening(true);
    toast.info("Listening… speak now.");
  }

  return (
    <div className="flex flex-col h-[calc(100vh-57px)] max-w-3xl mx-auto px-4 py-4 sm:py-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4 shrink-0 pb-3 border-b">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
              Grounded Welfare Assistant
              <Badge
                variant="outline"
                className="text-[10px] text-emerald-700 dark:text-emerald-400 border-emerald-300 font-mono"
              >
                Official RAG
              </Badge>
            </h1>
            <p className="text-xs text-muted-foreground">
              Traceable answers derived from published government guidelines
            </p>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto space-y-4 rounded-2xl border bg-card/60 p-4 scroll-smooth"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.role === "assistant" && (
              <div className="h-8 w-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="h-4 w-4 text-primary" />
              </div>
            )}
            <div className="max-w-[85%] space-y-2">
              <div
                className={`rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed shadow-xs ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-xs"
                    : "bg-card text-foreground border rounded-tl-xs"
                }`}
              >
                {message.content}
              </div>

              {/* Source attribution & groundings */}
              {message.grounded_source && (
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground px-1 font-mono">
                  <ShieldCheck className="h-3 w-3 text-emerald-600 shrink-0" />
                  <span>Source: {message.grounded_source}</span>
                </div>
              )}

              {/* Conversational profile update prompt */}
              {message.suggested_profile_patch &&
                Object.keys(message.suggested_profile_patch).length > 0 && (
                  <div className="rounded-xl bg-primary/10 border border-primary/20 p-2.5 flex items-center justify-between gap-3 text-xs">
                    <span className="text-[11px] font-medium text-foreground">
                      Update profile with extracted details (
                      {Object.keys(message.suggested_profile_patch).join(", ")})?
                    </span>
                    {appliedPatches[index] ? (
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <Check className="h-3.5 w-3.5" /> Applied
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        className="h-7 text-xs font-bold rounded-lg gap-1 shrink-0"
                        onClick={() => applyProfilePatch(message.suggested_profile_patch!, index)}
                      >
                        <Check className="h-3 w-3" /> Apply to Profile
                      </Button>
                    )}
                  </div>
                )}
            </div>
            {message.role === "user" && (
              <div className="h-8 w-8 rounded-xl bg-muted border flex items-center justify-center shrink-0 mt-0.5">
                <UserIcon className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="bg-card border rounded-2xl rounded-tl-xs px-4 py-3 flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}
      </div>

      {/* Starter chips */}
      {messages.length <= 2 && (
        <div className="mt-3 flex flex-wrap gap-1.5 shrink-0">
          {STARTERS.map(({ text, icon: Icon }) => (
            <button
              key={text}
              type="button"
              onClick={() => send(text)}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-accent hover:border-primary/40 transition-colors disabled:opacity-50"
            >
              <Icon className="h-3.5 w-3.5 text-primary" />
              <span>{text}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-3 flex gap-2 shrink-0"
      >
        <Input
          ref={inputRef}
          placeholder="Ask in English, Hindi, or Hinglish… (e.g. 'I am 22 studying in Bihar')"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          className="rounded-xl text-xs h-11"
        />
        <Button
          type="button"
          variant="outline"
          onClick={startVoice}
          className="rounded-xl h-11 px-3 text-muted-foreground hover:text-foreground"
          aria-label="Voice input"
        >
          <Mic className={`h-4 w-4 ${listening ? "text-red-600 animate-pulse" : ""}`} />
        </Button>
        <Button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-xl h-11 px-4 text-xs font-bold"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
