
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "@tanstack/react-router";
import { connectRepository, analyzeFile } from "@/lib/server-fns";
import { AlertCircle, Github, Loader2, ClipboardPaste } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ConnectRepository({ onDone }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("github");
  const [value, setValue] = useState("");
  const [branch, setBranch] = useState("");
  const [pastePath, setPastePath] = useState("snippet.js");
  const [pasteCode, setPasteCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const connectGithub = async () => {
    const trimmed = value.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "");
    const [owner, name] = trimmed.split("/");
    if (!owner || !name) {
      setError("Enter the repository as owner/name, for example vercel/next.js");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { repositoryId } = await connectRepository({
        data: { owner, name, branch: branch.trim() || undefined },
      });
      onDone?.();
      navigate({ to: "/repository/$repositoryId", params: { repositoryId } });
    } catch (e) {
      setError(e?.message || "That repository could not be connected.");
    } finally {
      setBusy(false);
    }
  };

  const analyzePasted = async () => {
    if (!pasteCode.trim()) {
      setError("Paste some code first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const repo = await base44.entities.Repository.create({
        name: "Pasted snippet",
        owner: "local",
        provider: "paste",
        branch: "local",
        connected_account: "",
        last_synced_at: new Date().toISOString(),
        file_count: 1,
        description: "Code pasted straight into Bloat AI",
      });
      const { fileId } = await analyzeFile({
        data: { repositoryId: repo.id, path: pastePath.trim() || "snippet.js", content: pasteCode },
      });
      onDone?.();
      navigate({ to: "/analysis/$fileId/code", params: { fileId } });
    } catch (e) {
      setError(e?.message || "This code could not be analysed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex gap-1 border-b border-border p-1.5">
        <button
          type="button"
          onClick={() => {
            setMode("github");
            setError("");
          }}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
            mode === "github" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Github className="h-3.5 w-3.5" /> GitHub repository
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("paste");
            setError("");
          }}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
            mode === "paste" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ClipboardPaste className="h-3.5 w-3.5" /> Paste code
        </button>
      </div>

      <div className="space-y-3 p-3.5">
        {mode === "github" ? (
          <>
            <div className="space-y-1.5">
              <label className="text-[11.5px] font-medium text-muted-foreground">Repository</label>
              <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="owner/name"
                className="h-9 font-mono text-[12.5px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11.5px] font-medium text-muted-foreground">Branch (optional)</label>
              <Input
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="main"
                className="h-9 font-mono text-[12.5px]"
              />
            </div>
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">
              Public repositories work right away. Private ones need the GitHub connection added by the app owner.
            </p>
            <Button onClick={connectGithub} disabled={busy} className="w-full" size="sm">
              {busy ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
              {busy ? "Connecting…" : "Connect repository"}
            </Button>
          </>
        ) : (
          <>
            <div className="space-y-1.5">
              <label className="text-[11.5px] font-medium text-muted-foreground">File name</label>
              <Input
                value={pastePath}
                onChange={(e) => setPastePath(e.target.value)}
                placeholder="snippet.js"
                className="h-9 font-mono text-[12.5px]"
              />
            </div>
            <Textarea
              value={pasteCode}
              onChange={(e) => setPasteCode(e.target.value)}
              placeholder="Paste a function or a whole file…"
              className="min-h-[132px] resize-y font-mono text-[12px] leading-relaxed"
            />
            <Button onClick={analyzePasted} disabled={busy} className="w-full" size="sm">
              {busy ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
              {busy ? "Annotating every line…" : "Analyse this code"}
            </Button>
          </>
        )}

        {error ? (
          <p className="flex items-start gap-1.5 rounded-md bg-destructive/8 px-2 py-1.5 text-[11.5px] leading-relaxed text-destructive">
            <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" /> {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
