import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Sparkles, Loader2, Clock, Rocket, Paperclip, X, Plus, RefreshCw, Check, Eye, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiMembershipPreview } from "@/components/AiMembershipPreview";
import { buildInputSchema, type BuildAttachment } from "@/lib/ai-builder-input";
import { listAiBuilds, startAiBuild, publishAiBuild, type AiBuild } from "@/lib/ai-builder.functions";

const SUGGESTIONS = [
  { label: "Gaming guild", brief: "A welcoming Discord gaming guild with weekly tournaments, squad matchmaking and coaching. Create three affordable tiers including a free tier." },
  { label: "Creator studio", brief: "A Discord for independent artists with critique nights, behind-the-scenes work and monthly resource packs. Create three membership tiers with a friendly tone." },
  { label: "Developer collective", brief: "A Discord for indie developers with code reviews, weekly demos, pair programming and a private jobs channel. Create three tiers including a free community tier." },
  { label: "Study circle", brief: "A free Discord study community with accountability groups, revision resources and weekly study sessions. Make all tiers free with a cozy tone." },
];

function countdown(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
const QUESTIONS: { key: string; label: string; options: string[] }[] = [
  { key: "Payouts", label: "How do you want to get paid?", options: ["Stripe payouts to my account", "Set up payouts later", "Free tiers only"] },
  { key: "Audience", label: "Who is your community for?", options: ["Gamers", "Creators & artists", "Developers", "Students", "Traders & investors"] },
  { key: "Price range", label: "Price range for paid tiers?", options: ["$1–5/mo", "$5–15/mo", "$15–50/mo", "$50+/mo"] },
  { key: "Number of tiers", label: "How many tiers?", options: ["2", "3", "4"] },
  { key: "Top perk", label: "Most important perk?", options: ["Exclusive channels", "Events & live sessions", "1:1 access / coaching", "Early access & drops", "Downloads & resources"] },
  { key: "Tone", label: "Tone of voice?", options: ["Friendly & casual", "Professional", "Hype & bold", "Cozy & chill"] },
];

export function AiBuilderView({ account, refreshCredits }: {
  account: { credits: number } | null;
  refreshCredits: () => Promise<void>;
}) {
  const list = useServerFn(listAiBuilds);
  const start = useServerFn(startAiBuild);
  const publish = useServerFn(publishAiBuild);
  const fileInput = useRef<HTMLInputElement>(null);
  const [builds, setBuilds] = useState<AiBuild[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [brief, setBrief] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attachments, setAttachments] = useState<BuildAttachment[]>([]);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [tab, setTab] = useState<"brief" | "preview">("brief");
  const selected = builds.find(build => build.id === selectedId) ?? null;
  const left = selected && now !== null ? new Date(selected.readyAt).getTime() - now : 1;
  const ready = left <= 0;

  const refresh = useCallback(async () => {
    setLoading(true);
    try { setBuilds(await list({})); setLoadError(false); }
    catch { setLoadError(true); }
    finally { setLoading(false); }
  }, [list]);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const attachFiles = async (files: FileList | null) => {
    if (!files) return;
    if (files.length + attachments.length > 3) { toast.error("Attach up to three files."); return; }
    setReading(true);
    try {
      const additions: BuildAttachment[] = [];
      for (const file of Array.from(files)) {
        const text = /\.(txt|md)$/i.test(file.name);
        const type = text ? (/\.md$/i.test(file.name) ? "text/markdown" : "text/plain") : file.type;
        if (!["text/plain", "text/markdown", "image/png", "image/jpeg", "image/webp"].includes(type)) throw new Error("Choose PNG, JPG, WebP, TXT or Markdown files.");
        if (file.size > 1_000_000 || file.size === 0) throw new Error("Each attachment must be non-empty and under 1 MB.");
        const content = text ? await file.text() : await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read image."));
          reader.onerror = () => reject(new Error("Could not read file."));
          reader.readAsDataURL(file);
        });
        const parsed = buildInputSchema.shape.attachments.unwrap().element.safeParse({ name: file.name, type, content });
        if (!parsed.success) throw new Error("Text references must be under 20,000 characters; images must be valid.");
        additions.push(parsed.data);
      }
      setAttachments(current => [...current, ...additions]);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not attach files."); }
    finally { setReading(false); if (fileInput.current) fileInput.current.value = ""; }
  };

  const onStart = async () => {
    setBusy(true);
    try {
      const result = await start({ data: { brief, answers, attachments } });
      if (!result.ok) { toast.error(result.reason); await refresh(); return; }
      setBuilds(current => [result.build, ...current.filter(b => b.id !== result.build.id)]);
      setSelectedId(result.build.id);
      setTab("preview");
      toast.success("Your design is ready to preview. Publishing unlocks after the 10-minute countdown.");
    } catch { toast.error("Could not start the build. Please try again."); }
    finally { await refreshCredits(); setBusy(false); }
  };

  const onPublish = async () => {
    if (!selected) return;
    setPublishing(true);
    try {
      const result = await publish({ data: { id: selected.id } });
      if (!result.ok) toast.error(result.reason);
      else { toast.success("Your membership is live!"); await refresh(); }
    } catch { toast.error("Could not publish this membership."); }
    finally { setPublishing(false); }
  };

  return (
    <div className="mx-auto max-w-7xl min-w-0">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">Membership studio · 1 credit per build</p><h1 className="text-3xl font-bold">Build with AI</h1></div>
        <Button variant="outline" onClick={() => { setSelectedId(null); setBrief(""); setAnswers({}); setAttachments([]); setTab("brief"); }} disabled={busy}><Plus /> New build</Button>
      </header>
      <div className="flex gap-2 border-b border-border py-3 lg:hidden">
        <Button variant={tab === "brief" ? "secondary" : "ghost"} onClick={() => setTab("brief")}><Wand2 /> Brief</Button>
        <Button variant={tab === "preview" ? "secondary" : "ghost"} onClick={() => setTab("preview")}><Eye /> Preview</Button>
      </div>
      <div className="grid min-w-0 gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className={`${tab === "brief" ? "block" : "hidden"} min-w-0 lg:block`}>
          <h2 className="text-lg font-semibold">What are you creating?</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">{SUGGESTIONS.map(s => <Button key={s.label} variant="outline" className="h-auto justify-start whitespace-normal py-3 text-left" onClick={() => { setBrief(s.brief); setSelectedId(null); }} disabled={busy}><Sparkles /> {s.label}</Button>)}</div>
          <label htmlFor="brief" className="mt-6 block text-sm font-semibold">Community brief</label>
          <textarea id="brief" value={brief} onChange={e => setBrief(e.target.value)} rows={6} maxLength={2000} disabled={busy} placeholder="Who is your community for? What will members get?" className="mt-2 w-full resize-y rounded-lg border border-input bg-surface p-4 text-sm outline-none focus:border-primary" />
          <div className="mt-2 flex items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={() => fileInput.current?.click()} disabled={busy || reading || attachments.length >= 3}><Paperclip /> {reading ? "Reading…" : "Attach references"}</Button>
            <span className="text-xs text-muted-foreground">{brief.length}/2000</span>
          </div>
          <input ref={fileInput} type="file" multiple accept="image/png,image/jpeg,image/webp,.txt,.md" aria-label="Reference attachments" className="hidden" onChange={e => void attachFiles(e.target.files)} />
          <p className="mt-1 text-xs text-muted-foreground">PNG, JPG, WebP, TXT, Markdown · 1 MB each · 3 files</p>
          {attachments.length > 0 && <ul className="mt-3 space-y-2">{attachments.map((file, i) => <li key={i} className="flex min-w-0 items-center gap-3 rounded-md border border-border p-2">{file.type.startsWith("image/") ? <img src={file.content} alt="Attached reference" className="h-10 w-10 rounded object-cover" /> : <Paperclip className="h-5 w-5 shrink-0 text-muted-foreground" />}<span className="min-w-0 flex-1 truncate text-xs">{file.name}</span><Button size="icon" variant="ghost" aria-label={`Remove ${file.name}`} disabled={busy} onClick={() => setAttachments(a => a.filter((_, n) => n !== i))}><X /></Button></li>)}</ul>}
          <details className="mt-6 border-y border-border py-4"><summary className="cursor-pointer text-sm font-semibold">Membership preferences</summary><div className="mt-5 space-y-4">{QUESTIONS.map(q => <label key={q.key} className="block text-xs font-semibold">{q.label}<select value={answers[q.key] ?? ""} disabled={busy} onChange={e => setAnswers(a => ({ ...a, [q.key]: e.target.value }))} className="mt-2 block w-full rounded-md border border-input bg-surface p-2 text-sm font-normal"><option value="">Let AI choose</option>{q.options.map(o => <option key={o}>{o}</option>)}</select></label>)}</div></details>
          <Button className="mt-6 w-full" size="lg" disabled={busy || reading || !account || account.credits < 1 || brief.trim().length < 10} onClick={onStart}>{busy ? <Loader2 className="animate-spin" /> : <Sparkles />}{busy ? "Designing your membership…" : "Build my membership · 1 credit"}</Button>
          {account && account.credits < 1 && <p role="alert" className="mt-3 text-sm text-destructive">You're out of DisMembership credits. Your daily credits refill at midnight UTC.</p>}
          <section className="mt-8 border-t border-border pt-6"><div className="flex items-center justify-between"><h2 className="font-semibold">Your builds</h2><Button size="icon" variant="ghost" aria-label="Refresh builds" onClick={() => void refresh()} disabled={loading}><RefreshCw className={loading ? "animate-spin" : ""} /></Button></div>
            {loadError ? <p role="alert" className="mt-3 text-sm text-destructive">Couldn’t load builds. Try refreshing.</p> : loading ? <p className="mt-3 text-sm text-muted-foreground">Loading builds…</p> : builds.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No builds yet.</p> : <div className="mt-3 space-y-2">{builds.map(b => <Button key={b.id} variant={selectedId === b.id ? "secondary" : "ghost"} className="h-auto w-full min-w-0 justify-between gap-3 py-3" onClick={() => { setSelectedId(b.id); setTab("preview"); }}><span className="truncate">{b.name ?? "Untitled build"}</span><span className="shrink-0 text-xs text-muted-foreground">{b.status === "published" ? "Published" : b.status === "failed" ? "Failed" : now !== null && new Date(b.readyAt).getTime() <= now ? "Ready" : "Countdown"}</span></Button>)}</div>}
          </section>
        </div>
        <div className={`${tab === "preview" ? "block" : "hidden"} min-w-0 border-border lg:block lg:border-l lg:pl-8`}>
          <div className="mb-6 flex items-center justify-between gap-3"><h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Membership preview</h2>{busy && <Loader2 className="h-4 w-4 animate-spin text-primary" />}</div>
          <AiMembershipPreview blueprint={selected?.blueprint ?? null} />
          {selected && <div className="mt-8 border-t border-border pt-6">
            {selected.status === "failed" ? <p role="alert" className="text-sm text-destructive">This build didn’t finish. Start a fresh build.</p> : selected.status === "published" ? <div className="flex items-center gap-3"><Check className="text-accent" /><span className="text-sm">Published</span><Button asChild variant="outline"><Link to="/dashboard">Manage membership</Link></Button></div> : <><div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground"><Clock className="h-4 w-4" />{ready ? "Ready to publish" : `Publishing unlocks in ${countdown(left)}`}</div><Button size="lg" onClick={onPublish} disabled={!ready || publishing || !selected.blueprint}>{publishing ? <Loader2 className="animate-spin" /> : <Rocket />}Publish membership</Button></>}
          </div>}
        </div>
      </div>
    </div>
  );
}
