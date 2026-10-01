import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Sparkles, Loader2, Clock, Rocket, ExternalLink } from "lucide-react";
import { listAiBuilds, startAiBuild, publishAiBuild, type AiBuild } from "@/lib/ai-builder.functions";

function useCountdown(readyAt: string) {
  const [left, setLeft] = useState(() => new Date(readyAt).getTime() - Date.now());
  useEffect(() => {
    setLeft(new Date(readyAt).getTime() - Date.now());
    const t = setInterval(() => setLeft(new Date(readyAt).getTime() - Date.now()), 1000);
    return () => clearInterval(t);
  }, [readyAt]);
  return left;
}

function fmt(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

const QUESTIONS: { key: string; label: string; options: string[] }[] = [
  { key: "Payouts", label: "How do you want to get paid?", options: ["Stripe payouts to my account", "Set up payouts later", "Free tiers only"] },
  { key: "Audience", label: "Who is your community for?", options: ["Gamers", "Creators & artists", "Developers", "Students", "Traders & investors"] },
  { key: "Price range", label: "Price range for paid tiers?", options: ["$1–5/mo", "$5–15/mo", "$15–50/mo", "$50+/mo"] },
  { key: "Number of tiers", label: "How many tiers?", options: ["2", "3", "4"] },
  { key: "Top perk", label: "Most important perk?", options: ["Exclusive channels", "Events & live sessions", "1:1 access / coaching", "Early access & drops", "Downloads & resources"] },
  { key: "Tone", label: "Tone of voice?", options: ["Friendly & casual", "Professional", "Hype & bold", "Cozy & chill"] },
];

export function AiBuilderView() {
  const list = useServerFn(listAiBuilds);
  const start = useServerFn(startAiBuild);
  const publish = useServerFn(publishAiBuild);
  const [builds, setBuilds] = useState<AiBuild[]>([]);
  const [brief, setBrief] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [publishing, setPublishing] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setBuilds(await list({}));
    } catch {
      /* ignore */
    }
  }, [list]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const onStart = async () => {
    setBusy(true);
    try {
      const res = await start({ data: { brief, answers } });
      if (!res.ok) {
        toast.error(res.reason);
      } else {
        toast.success("The AI builder is on it — ready in 10 minutes.");
        setBrief("");
        await refresh();
      }
    } catch {
      toast.error("Could not start the build.");
    } finally {
      setBusy(false);
    }
  };

  const onPublish = async (id: string) => {
    setPublishing(id);
    try {
      const res = await publish({ data: { id } });
      if (!res.ok) toast.error(res.reason);
      else {
        toast.success("Published! Your membership link is live.");
        await refresh();
      }
    } catch {
      toast.error("Could not publish that build.");
    } finally {
      setPublishing(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">Build with AI</h1>
          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
            New
          </span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Describe your community and the AI builder designs the whole membership — name, tagline and tiers with
          perks. It takes 10 minutes, then you publish it in one click. Free for everyone.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface/70 p-5">
        <label htmlFor="brief" className="text-sm font-semibold">
          Tell the builder about your community
        </label>
        <textarea
          id="brief"
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          rows={5}
          maxLength={2000}
          placeholder="A Discord for indie game devs — weekly playtests, asset packs, code reviews and a private jobs board."
          className="mt-3 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"
        />
        <div className="mt-5 space-y-4">
          {QUESTIONS.map((q) => (
            <div key={q.key}>
              <div className="text-xs font-semibold">{q.label}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {q.options.map((o) => {
                  const on = answers[q.key] === o;
                  return (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setAnswers((a) => ({ ...a, [q.key]: on ? "" : o }))}
                      className={`rounded-full border px-3 py-1 text-xs transition ${on ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">{brief.trim().length} / 2000</span>
          <button
            onClick={onStart}
            disabled={busy || brief.trim().length < 10}
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Build my membership
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground">Your builds</h2>
        {builds.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No builds yet — describe your community above to get started.
          </p>
        )}
        {builds.map((b) => (
          <BuildCard
            key={b.id}
            build={b}
            publishing={publishing === b.id}
            onPublish={() => onPublish(b.id)}
          />
        ))}
      </div>
    </div>
  );
}

function BuildCard({
  build,
  publishing,
  onPublish,
}: {
  build: AiBuild;
  publishing: boolean;
  onPublish: () => void;
}) {
  const left = useCountdown(build.readyAt);
  const ready = left <= 0;
  const published = build.status === "published";
  const failed = build.status === "failed";

  return (
    <div className="rounded-2xl border border-border bg-surface/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-semibold">{build.name ?? "Designing…"}</div>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{build.brief}</p>
        </div>
        {published ? (
          <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">Published</span>
        ) : failed ? (
          <span className="rounded-full bg-destructive/15 px-3 py-1 text-xs font-semibold text-destructive">
            Didn&apos;t finish
          </span>
        ) : ready ? (
          <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">Ready</span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-semibold tabular-nums">
            <Clock className="h-3.5 w-3.5" /> {fmt(left)}
          </span>
        )}
      </div>

      {build.blueprint && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {build.blueprint.tiers?.map((t) => (
            <div key={t.name} className="rounded-xl border border-border/70 p-3">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>{t.name}</span>
                <span>{t.price ? `$${t.price}/mo` : "Free"}</span>
              </div>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                {t.perks?.slice(0, 4).map((p) => <li key={p}>• {p}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        {published ? (
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Manage it in Overview
          </Link>
        ) : (
          <button
            onClick={onPublish}
            disabled={!ready || publishing || failed || !build.blueprint}
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Rocket className="h-3.5 w-3.5" />}
            Publish membership
          </button>
        )}
        {!ready && !published && !failed && (
          <span className="text-xs text-muted-foreground">Publishing unlocks when the countdown ends.</span>
        )}
      </div>
    </div>
  );
}
