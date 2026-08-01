import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ChevronUp, Lightbulb, Loader2, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Status = "under_review" | "in_progress" | "shipped";

type Request = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: Status;
  created_at: string;
};

const STATUS_META: Record<Status, { label: string; shape: "circle" | "triangle" | "square"; color: string }> = {
  under_review: { label: "Under review", shape: "circle", color: "text-muted-foreground" },
  in_progress: { label: "In progress", shape: "triangle", color: "text-primary" },
  shipped: { label: "Shipped", shape: "square", color: "text-emerald-400" },
};

function ShapeBadge({ status }: { status: Status }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-surface px-2.5 py-1 text-[11px] font-medium ${meta.color}`}
      title={meta.label}
    >
      {meta.shape === "circle" && <span className="h-2.5 w-2.5 rounded-full bg-current" />}
      {meta.shape === "triangle" && (
        <span
          className="h-0 w-0 border-x-[6px] border-b-[10px] border-x-transparent"
          style={{ borderBottomColor: "currentColor" }}
        />
      )}
      {meta.shape === "square" && <span className="h-2.5 w-2.5 bg-current" />}
      {meta.label}
    </span>
  );
}

const FILTERS: { key: Status | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "under_review", label: "Under review" },
  { key: "in_progress", label: "In progress" },
  { key: "shipped", label: "Shipped" },
];

export function FeatureRequestsView({ userId }: { userId: string | undefined }) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [myVotes, setMyVotes] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data, error } = await supabase
      .from("feature_requests")
      .select("id,user_id,title,description,status,created_at")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRequests((data ?? []) as Request[]);

    const { data: voteRows } = await supabase.from("feature_request_votes").select("request_id,user_id");
    const counts: Record<string, number> = {};
    const mine = new Set<string>();
    (voteRows ?? []).forEach((v: { request_id: string; user_id: string }) => {
      counts[v.request_id] = (counts[v.request_id] ?? 0) + 1;
      if (userId && v.user_id === userId) mine.add(v.request_id);
    });
    setVotes(counts);
    setMyVotes(mine);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const submit = async () => {
    if (!userId) return toast.error("Sign in to submit a request");
    const t = title.trim();
    if (t.length < 4) return toast.error("Give your request a clearer title");
    if (t.length > 120) return toast.error("Title must be under 120 characters");
    if (desc.length > 1000) return toast.error("Description must be under 1000 characters");
    setSaving(true);
    const { error } = await supabase
      .from("feature_requests")
      .insert({ user_id: userId, title: t, description: desc.trim() || null });
    setSaving(false);
    if (error) return toast.error(error.message);
    setTitle("");
    setDesc("");
    toast.success("Request submitted — it's under review");
    load();
  };

  const toggleVote = async (id: string) => {
    if (!userId) return toast.error("Sign in to vote");
    const voted = myVotes.has(id);
    // optimistic
    setMyVotes((prev) => {
      const next = new Set(prev);
      voted ? next.delete(id) : next.add(id);
      return next;
    });
    setVotes((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + (voted ? -1 : 1) }));

    const { error } = voted
      ? await supabase.from("feature_request_votes").delete().eq("request_id", id).eq("user_id", userId)
      : await supabase.from("feature_request_votes").insert({ request_id: id, user_id: userId });
    if (error) {
      toast.error(error.message);
      load();
    }
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("feature_requests").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Request deleted");
    load();
  };

  const visible = (filter === "all" ? requests : requests.filter((r) => r.status === filter)).slice().sort(
    (a, b) => (votes[b.id] ?? 0) - (votes[a.id] ?? 0),
  );

  return (
    <div>
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Lightbulb className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Feature requests</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Submit ideas and vote on what Solly should build next.
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <ShapeBadge status="under_review" />
        <ShapeBadge status="in_progress" />
        <ShapeBadge status="shipped" />
      </div>

      {/* Submit */}
      <div className="card-surface mt-6 rounded-2xl p-5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          placeholder="Your idea in one line…"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="Why would this help your community? (optional)"
          className="mt-3 w-full resize-none rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary"
        />
        <div className="mt-3 flex justify-end">
          <button
            onClick={submit}
            disabled={saving}
            className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Submit request
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              filter === f.key
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-surface text-muted-foreground hover:bg-muted"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="mt-4 space-y-3">
        {loading ? (
          [0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface/60" />)
        ) : visible.length === 0 ? (
          <div className="card-surface rounded-2xl p-10 text-center text-sm text-muted-foreground">
            No requests here yet — be the first to post one.
          </div>
        ) : (
          visible.map((r) => (
            <div key={r.id} className="card-surface flex items-start gap-4 rounded-2xl p-4">
              <button
                onClick={() => toggleVote(r.id)}
                className={`flex w-12 shrink-0 flex-col items-center rounded-xl border py-2 text-xs font-semibold transition ${
                  myVotes.has(r.id)
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-surface text-muted-foreground hover:bg-muted"
                }`}
                aria-label={myVotes.has(r.id) ? "Remove vote" : "Upvote"}
              >
                <ChevronUp className="h-4 w-4" />
                {votes[r.id] ?? 0}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold">{r.title}</h3>
                  <ShapeBadge status={r.status} />
                </div>
                {r.description && <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>}
              </div>
              {userId === r.user_id && (
                <button
                  onClick={() => remove(r.id)}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Delete request"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
