import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X, Plus, Trash2, ClipboardList, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { Database } from "@/integrations/supabase/types";

type Plan = Database["public"]["Tables"]["membership_plans"]["Row"];
const columns = [
  { status: "proposed", title: "Proposed", color: "text-primary", dot: "bg-primary" },
  { status: "planned", title: "Planned", color: "text-accent", dot: "bg-accent" },
  { status: "rejected", title: "Rejected", color: "text-destructive", dot: "bg-destructive" },
] as const;
const field = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary";

export function PlanMembershipView({ userId }: { userId?: string }) {
  const cache = useQueryClient();
  const [selected, setSelected] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<{ plan: Plan; status: "planned" | "rejected" } | null>(null);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState({ kind: "tier", title: "", description: "", price: "0", perks: "" });
  const teams = useQuery({
    queryKey: ["planning-teams", userId], enabled: !!userId,
    queryFn: async () => {
      if (!userId) return [];
      const { data: staff, error: staffError } = await supabase.from("membership_staff").select("membership_id").eq("user_id", userId);
      if (staffError) throw staffError;
      const ids = (staff ?? []).map((s) => s.membership_id);
      const owned = await supabase.from("memberships").select("id,name,owner_id").eq("owner_id", userId);
      if (owned.error) throw owned.error;
      if (!ids.length) return owned.data ?? [];
      const staffed = await supabase.from("memberships").select("id,name,owner_id").in("id", ids);
      if (staffed.error) throw staffed.error;
      return [...(owned.data ?? []), ...(staffed.data ?? []).filter((m) => !owned.data?.some((o) => o.id === m.id))];
    },
  });
  const membership = teams.data?.find((m) => m.id === selected) ?? teams.data?.[0];
  const mid = membership?.id;
  const isOwner = membership?.owner_id === userId;
  const plans = useQuery({
    queryKey: ["membership-plans", mid, userId], enabled: !!mid && !!userId, refetchInterval: 10000,
    queryFn: async () => {
      if (!mid) return [];
      const { data, error } = await supabase.from("membership_plans").select("*").eq("membership_id", mid).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => cache.invalidateQueries({ queryKey: ["membership-plans", mid, userId] });
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!mid || !userId || busy) return;
    const cents = Math.round(Number(draft.price) * 100);
    if (!draft.title.trim() || !Number.isSafeInteger(cents) || cents < 0 || cents > 2147483647) return toast.error("Enter a title and a valid price.");
    setBusy(true);
    try {
      const { error } = await supabase.from("membership_plans").insert({ membership_id: mid, created_by: userId, kind: draft.kind, title: draft.title.trim(), description: draft.description.trim() || null, price_cents: cents, perks: draft.perks.trim() || null, status: "proposed" });
      if (error) throw error;
      await refresh();
      setDraft({ kind: "tier", title: "", description: "", price: "0", perks: "" });
      setFormOpen(false);
      toast.success("Suggestion submitted");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not submit suggestion."); }
    finally { setBusy(false); }
  };
  const saveReview = async () => {
    if (!review || !mid || !isOwner || busy) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.from("membership_plans").update({ status: review.status, review_note: note.trim() || null }).eq("id", review.plan.id).eq("membership_id", mid).select("id").single();
      if (error || !data) throw error ?? new Error("Review was not saved.");
      await refresh(); setReview(null); toast.success("Review saved");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save review."); }
    finally { setBusy(false); }
  };
  const remove = async (plan: Plan) => {
    if (busy || !window.confirm(`Delete “${plan.title}”?`)) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.from("membership_plans").delete().eq("id", plan.id).select("id").single();
      if (error || !data) throw error ?? new Error("Suggestion was not deleted.");
      await refresh(); toast.success("Suggestion deleted");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not delete suggestion."); }
    finally { setBusy(false); }
  };

  return <div className="min-w-0 space-y-7">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3"><ClipboardList className="size-6 text-primary" /><h1 className="text-2xl font-bold">Plan membership</h1><span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">New</span></div>
      <Button disabled={!mid || !!teams.error} onClick={() => setFormOpen(true)}><Plus /> Suggest a plan</Button>
    </div>
    {teams.isPending ? <p className="text-sm text-muted-foreground">Loading memberships…</p> : teams.error ? <div role="alert">Could not load memberships. <Button variant="outline" onClick={() => teams.refetch()}>Retry</Button></div> : !membership ? <p className="text-sm text-muted-foreground">No memberships yet. Create one or accept a staff invitation.</p> : <>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <label className="w-full max-w-sm text-xs font-medium text-muted-foreground">Membership<select aria-label="Planning membership" className={field} value={mid} onChange={(e) => setSelected(e.target.value)}>{teams.data?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
        <span className="text-xs text-muted-foreground">{isOwner ? "Owner" : "Staff"} · Free & paid memberships</span>
      </div>
      {plans.error ? <div role="alert">Could not load plans. <Button variant="outline" onClick={() => plans.refetch()}>Retry</Button></div> : <div className="grid min-w-0 gap-6 xl:grid-cols-3">
        {columns.map((column) => {
          const rows = (plans.data ?? []).filter((p) => p.status === column.status);
          return <section key={column.status} aria-label={column.title} className="min-w-0">
            <h2 className={`mb-4 flex items-center gap-2 text-sm font-semibold ${column.color}`}><span className={`size-2 rounded-full ${column.dot}`} />{column.title}<span className="ml-auto text-muted-foreground">{rows.length}</span></h2>
            {plans.isPending ? <p className="text-sm text-muted-foreground">Loading plans…</p> : !rows.length ? <p className="border-t border-dashed border-border py-6 text-sm text-muted-foreground">No {column.title.toLowerCase()} plans.</p> : <div className="space-y-3">{rows.map((plan) => <article key={plan.id} className="min-w-0 rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground"><span>{plan.kind === "tier" ? "Tier" : "Membership"} · {plan.created_by === userId ? "You" : "Team member"}</span>{(isOwner || plan.created_by === userId) && <Button disabled={busy} variant="ghost" size="icon" aria-label={`Delete ${plan.title}`} title="Delete suggestion" onClick={() => remove(plan)}><Trash2 className="size-4" /></Button>}</div>
              <h3 className="mt-1 break-words text-base font-semibold">{plan.title}</h3>
              <p className="mt-2 text-sm font-medium">{plan.price_cents === 0 ? "Free" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(plan.price_cents / 100)}</p>
              {plan.description && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">{plan.description}</p>}
              {plan.perks && <ul className="mt-3 space-y-1 text-sm">{plan.perks.split("\n").filter(Boolean).map((perk, i) => <li key={i} className="flex gap-2 break-words"><Check className="mt-0.5 size-4 shrink-0 text-accent" /><span className="min-w-0 break-words">{perk}</span></li>)}</ul>}
              {plan.review_note && <div className="mt-4 border-t border-border pt-3"><p className="text-xs font-medium">Owner’s review</p><p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">{plan.review_note}</p></div>}
              {isOwner && <div className="mt-4 flex flex-wrap gap-2">{plan.status !== "planned" && <Button size="sm" disabled={busy} onClick={() => { setNote(plan.review_note ?? ""); setReview({ plan, status: "planned" }); }}><Check /> Approve</Button>}{plan.status !== "rejected" && <Button size="sm" variant="outline" disabled={busy} onClick={() => { setNote(plan.review_note ?? ""); setReview({ plan, status: "rejected" }); }}><X /> Reject</Button>}</div>}
            </article>)}</div>}
          </section>;
        })}
      </div>}
    </>}
    <Dialog open={formOpen} onOpenChange={(open) => { if (!busy) setFormOpen(open); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Suggest a plan</DialogTitle></DialogHeader><form onSubmit={submit} className="space-y-4">
      <label className="block text-sm">Type<select className={field} value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value })}><option value="tier">Tier</option><option value="membership">Membership</option></select></label>
      <label className="block text-sm">Name<input required maxLength={120} className={field} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
      <label className="block text-sm">Description<textarea maxLength={2000} rows={3} className={field} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
      <label className="block text-sm">Price (USD)<input required type="number" min="0" max="21474836.47" step="0.01" className={field} value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></label>
      <label className="block text-sm">Perks<textarea maxLength={2000} rows={3} className={field} value={draft.perks} onChange={(e) => setDraft({ ...draft, perks: e.target.value })} /></label>
      <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={() => setFormOpen(false)}>Cancel</Button><Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Submit suggestion</Button></DialogFooter>
    </form></DialogContent></Dialog>
    <Dialog open={!!review} onOpenChange={(open) => { if (!open && !busy) setReview(null); }}><DialogContent><DialogHeader><DialogTitle>{review?.status === "planned" ? "Approve plan" : "Reject plan"}</DialogTitle></DialogHeader><p className="break-words text-sm">{review?.plan.title}</p><label className="text-sm">Review note (optional)<textarea maxLength={1000} rows={4} className={field} value={note} onChange={(e) => setNote(e.target.value)} /></label><DialogFooter><Button variant="outline" disabled={busy} onClick={() => setReview(null)}>Cancel</Button><Button disabled={busy} onClick={saveReview}>{busy && <Loader2 className="animate-spin" />}Save review</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}