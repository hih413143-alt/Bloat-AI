
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { analysisRouteApi } from "@/lib/analysisRoute";
import ChatPanel from "@/components/workspace/ChatPanel";
import { chatAboutFile } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/analysis/$fileId/")({
  ssr: false,
  component: ChatTab,
});

function ChatTab() {
  const { file } = analysisRouteApi.useLoaderData();
  const [messages, setMessages] = useState(
    file.summary ? [{ role: "assistant", content: file.summary }] : []
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const send = async (text) => {
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setSending(true);
    setError("");
    try {
      const { answer } = await chatAboutFile({
        data: {
          fileId: file.id,
          question: text,
          history: next.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        },
      });
      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
    } catch (e) {
      setError(e?.message || "That question could not be answered right now.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col">
      <ChatPanel messages={messages} onSend={send} isSending={sending} />
      {error ? <p className="mt-2 text-[11.5px] text-destructive">{error}</p> : null}
    </div>
  );
}
