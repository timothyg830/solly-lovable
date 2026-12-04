import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, ClipboardList, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Mem = { id: string; slug: string; name: string };
type App = { id: string; discord_name: string; motivation: string; experience: string; availability: string; status: string; review_note: string; created_at: string };

export function StaffApplicationsView({ memberships }: { memberships: Mem[] }) {
  const [selected, setSelected] = useState(memberships[0]?.id ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [desc, setDesc] = useState("");
  const [exists, setExists] = useState(false);
  const [apps, setApps] = useState<App[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<"pending" | "accepted" | "rejected">("pending");
  const mem = memberships.find((m) => m.id === selected);

  const load = async (mid: string) => {
    if (!mid) return;
    const [{ data: rec }, { data: rows }] = await Promise.all([
      supabase.from("membership_recruitment").select("is_open,description").eq("membership_id", mid).maybeSingle(),
      supabase.from("membership_staff_applications").select("id,discord_name,motivation,experience,availability,status,review_note,created_at").eq("membership_id", mid).order("created_at", { ascending: false }),
    ]);
    setExists(!!rec); setIsOpen(rec?.is_open ?? false); setDesc(rec?.description ?? "");
    setApps((rows ?? []) as App[]);
  };
  useEffect(() => { load(selected); }, [selected]);

  const save = async () => {
    const payload = { membership_id: selected, is_open: isOpen, description: desc.trim().slice(0, 1000) };
    const { error } = exists
      ? await supabase.from("membership_recruitment").update(payload).eq("membership_id", selected)
      : await supabase.from("membership_recruitment").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(isOpen ? "Staff applications are open" : "Staff applications are closed");
    load(selected);
  };

  const review = async (id: string, decision: "accepted" | "rejected") => {
    const { error } = await supabase.rpc("review_staff_application", { _application_id: id, _decision: decision, _note: (notes[id] ?? "").slice(0, 500) });
    if (error) return toast.error(error.message);
    toast.success(decision === "accepted" ? "Applicant added to your staff team" : "Application rejected");
    load(selected);
  };

  const link = mem ? `${typeof window !== "undefined" ? window.location.origin : ""}/m/${mem.slug}/apply` : "";
  const shown = apps.filter((a) => a.status === filter);

  if (!memberships.length) return <div className="card-surface rounded-2xl p-8 text-center text-muted-foreground">Create a membership first to recruit staff.</div>;

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary"><ClipboardList className="h-5 w-5" /></div>
        <div>
          <h1 className="text-2xl font-bold">Staff applications <span className="ml-1 rounded-full bg-primary/15 px-2 py-0.5 align-middle text-[10px] font-bold uppercase text-primary">New</span></h1>
          <p className="text-sm text-muted-foreground">Open applications, share the link in Discord, and accept people onto your staff team.</p>
        </div>
      </div>

      <select value={selected} onChange={(e) => setSelected(e.target.value)} className="mt-6 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm sm:w-72">
        {memberships.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="card-surface h-fit rounded-2xl p-5">
          <h2 className="font-semibold">Recruitment</h2>
          <label className="mt-4 flex items-center justify-between gap-3 text-sm">
            <span>Accept applications</span>
            <input type="checkbox" checked={isOpen} onChange={(e) => setIsOpen(e.target.checked)} className="h-5 w-5 accent-[var(--primary)]" />
          </label>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={1000} rows={4} placeholder="What will staff help with? e.g. moderating, events, onboarding" className="mt-3 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
          <button onClick={save} className="btn-primary mt-3 w-full rounded-lg px-3 py-2 text-sm font-semibold">Save</button>
          {exists && isOpen && (
            <button onClick={() => { navigator.clipboard.writeText(link); toast.success("Application link copied"); }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">
              <Copy className="h-4 w-4" /> Copy application link
            </button>
          )}
        </div>

        <div>
          <div className="flex gap-2">
            {(["pending", "accepted", "rejected"] as const).map((s) => (
              <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${filter === s ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"}`}>
                {s} ({apps.filter((a) => a.status === s).length})
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-3">
            {!shown.length && <div className="card-surface rounded-2xl p-6 text-center text-sm text-muted-foreground">No {filter} applications.</div>}
            {shown.map((a) => (
              <div key={a.id} className="card-surface rounded-2xl p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <div className="truncate font-semibold">{a.discord_name}</div>
                  <span className="shrink-0 text-xs text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</span>
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div><dt className="text-xs uppercase text-muted-foreground">Why they want to help</dt><dd className="whitespace-pre-wrap">{a.motivation}</dd></div>
                  <div><dt className="text-xs uppercase text-muted-foreground">Experience</dt><dd className="whitespace-pre-wrap">{a.experience}</dd></div>
                  <div><dt className="text-xs uppercase text-muted-foreground">Availability</dt><dd className="whitespace-pre-wrap">{a.availability}</dd></div>
                </dl>
                {a.status === "pending" ? (
                  <div className="mt-4">
                    <input value={notes[a.id] ?? ""} onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })} placeholder="Optional note to the applicant" className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => review(a.id, "accepted")} className="btn-primary flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold"><Check className="h-4 w-4" /> Accept</button>
                      <button onClick={() => review(a.id, "rejected")} className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"><X className="h-4 w-4" /> Reject</button>
                    </div>
                  </div>
                ) : a.review_note ? <p className="mt-3 text-xs text-muted-foreground">Note: {a.review_note}</p> : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
