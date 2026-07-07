import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Send, Bot, User as UserIcon, Mic, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/chat")({
  head: () => ({ meta: [{ title: "Assistant - SchemeGuard" }] }),
  component: ChatPage,
});

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = [
  { text: "Which schemes am I eligible for?", emoji: "🏆" },
  { text: "How do I apply for PM-KISAN?", emoji: "📋" },
  { text: "Is this a scam? Pay Rs. 499 to claim PM Kisan", emoji: "🚨" },
  { text: "Schemes for women entrepreneurs?", emoji: "👩‍💼" },
];

function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! 👋 I'm your SchemeGuard assistant. Ask me about government schemes, eligibility, application documents, suspicious messages, URLs, job scams, or filing reports.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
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
      const { reply } = await api.chat(next.slice(-12));
      setMessages([...next, { role: "assistant", content: reply || "(no reply)" }]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Chat failed");
      setMessages(next);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return toast.error("Voice input not supported in this browser");
    const rec = new SpeechRecognition();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onresult = (event) =>
      setInput((prev) => (prev ? prev + " " : "") + event.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
    setListening(true);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] px-4 py-4 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 shrink-0">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shrink-0">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Scheme Assistant</h1>
          <p className="text-xs text-muted-foreground">Grounded on your profile & scheme database</p>
        </div>
      </div>

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto space-y-4 rounded-2xl border bg-muted/20 p-4 scroll-smooth"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-2.5 ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.role === "assistant" && (
              <div className="h-7 w-7 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="h-4 w-4 text-primary" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed shadow-sm ${
                message.role === "user"
                  ? "bg-primary text-primary-foreground rounded-tr-sm"
                  : "bg-card text-foreground border border-border/60 rounded-tl-sm"
              }`}
            >
              {message.content}
            </div>
            {message.role === "user" && (
              <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                <UserIcon className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="bg-card border border-border/60 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
              <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:0ms]" />
              <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:150ms]" />
              <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}
      </div>

      {/* Starter chips */}
      {messages.length <= 2 && (
        <div className="mt-3 flex flex-wrap gap-2 shrink-0">
          {STARTERS.map(({ text, emoji }) => (
            <button
              key={text}
              onClick={() => send(text)}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent hover:border-primary/30 transition-colors disabled:opacity-50"
            >
              <span>{emoji}</span>
              {text}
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
          placeholder="Ask about schemes, eligibility, applications, or scam checks…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          className="rounded-xl flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={startVoice}
          disabled={listening || loading}
          aria-label="Voice input"
          className="rounded-xl shrink-0"
        >
          <Mic className={`h-4 w-4 ${listening ? "text-red-600 animate-pulse" : ""}`} />
        </Button>
        <Button
          type="submit"
          disabled={loading || !input.trim()}
          size="icon"
          aria-label="Send"
          className="rounded-xl shrink-0"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
