
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowUp, Loader2, Sparkles } from "lucide-react";

const STARTERS = [
  "Explain the pagination loop",
  "What can I delete safely?",
  "Why is this function slow?",
];

export default function ChatPanel({ messages = [], onSend, isSending, starters = STARTERS }) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isSending]);

  const submit = () => {
    const text = draft.trim();
    if (!text || isSending) return;
    setDraft("");
    onSend?.(text);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={scrollRef} className="min-h-0 flex-1 space-y-5 overflow-y-auto scrollbar-thin px-1 py-2">
        {messages.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Sparkles className="h-4 w-4" strokeWidth={2} />
            </div>
            <p className="text-[14px] font-medium text-foreground">Ask about this file</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
              Bloat AI already read every line and function. Ask it what to cut, or where the risk is.
            </p>
          </div>
        ) : null}

        {messages.map((m, i) => (
          <div
            key={i}
            className={cn("animate-in-up flex gap-3", m.role === "user" ? "justify-end" : "justify-start")}
          >
            {m.role !== "user" ? (
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
                <Sparkles className="h-3 w-3" strokeWidth={2.4} />
              </div>
            ) : null}
            <div
              className={cn(
                "max-w-[76%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed",
                m.role === "user"
                  ? "bg-foreground text-background"
                  : "border border-border bg-card text-foreground/85"
              )}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
          </div>
        ))}

        {isSending ? (
          <div className="flex items-center gap-2 pl-9 text-[12.5px] text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Reading the file…
          </div>
        ) : null}
      </div>

      <div className="shrink-0 pt-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {starters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setDraft(s)}
              className="rounded-full border border-border bg-card px-2.5 py-1 text-[11.5px] text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-2 rounded-xl border border-border bg-card p-2 transition-colors focus-within:border-foreground/25">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder="Ask about this code…"
            className="max-h-32 min-h-[34px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[13px] outline-none placeholder:text-muted-foreground/70"
          />
          <button
            type="button"
            onClick={submit}
            disabled={!draft.trim() || isSending}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-background transition-opacity disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </div>
  );
}
