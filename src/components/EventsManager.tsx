import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Calendar, Ticket, Trash2, Plus, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@tanstack/react-router";

type Membership = { id: string; name: string; slug: string };
type EventRow = {
  id: string;
  membership_id: string;
  title: string;
  description: string | null;
  starts_at: string;
  location: string | null;
  ticket_price_cents: number;
  capacity: number | null;
};

export function EventsManager({
  memberships,
  isSubscriber,
  onUpgrade,
}: {
  memberships: Membership[];
  isSubscriber: boolean;
  onUpgrade: () => void;
}) {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [tickets, setTickets] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    membership_id: memberships[0]?.id ?? "",
    title: "",
    description: "",
    starts_at: "",
    location: "",
    price: "0",
    capacity: "",
  });

  useEffect(() => {
    if (!form.membership_id && memberships[0]) setForm((f) => ({ ...f, membership_id: memberships[0].id }));
  }, [memberships, form.membership_id]);

  const load = async () => {
    if (memberships.length === 0) { setEvents([]); return; }
    const ids = memberships.map((m) => m.id);
    const { data } = await supabase
      .from("events")
      .select("id,membership_id,title,description,starts_at,location,ticket_price_cents,capacity")
      .in("membership_id", ids)
      .order("starts_at", { ascending: true });
    const rows = (data ?? []) as EventRow[];
    setEvents(rows);
    if (rows.length) {
      const { data: t } = await supabase.from("event_tickets").select("event_id").in("event_id", rows.map((r) => r.id));
      const counts: Record<string, number> = {};
      (t ?? []).forEach((r: { event_id: string }) => { counts[r.event_id] = (counts[r.event_id] ?? 0) + 1; });
      setTickets(counts);
    } else setTickets({});
  };

  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [memberships.length]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSubscriber) { onUpgrade(); return; }
    if (!form.membership_id) { toast.error("Create a membership first"); return; }
    if (!form.title.trim() || !form.starts_at) { toast.error("Add a title and a start time"); return; }
    setBusy(true);
    const { error } = await supabase.from("events").insert({
      membership_id: form.membership_id,
      title: form.title.trim(),
      description: form.description.trim() || null,
      starts_at: new Date(form.starts_at).toISOString(),
      location: form.location.trim() || null,
      ticket_price_cents: Math.max(0, Math.round(parseFloat(form.price || "0") * 100)),
      capacity: form.capacity ? Math.max(1, parseInt(form.capacity, 10)) : null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Event published — members can grab tickets now.");
    setForm((f) => ({ ...f, title: "", description: "", starts_at: "", location: "", price: "0", capacity: "" }));
    void load();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Event removed");
    void load();
  };

  return (
    <div className="space-y-6">
      {!isSubscriber && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm">
          <span className="inline-flex items-center gap-2"><Lock className="h-4 w-4 text-primary" /> Events & ticketing is a DisMembership Stripe feature.</span>
          <button onClick={onUpgrade} className="btn-primary rounded-lg px-3 py-1.5 text-xs font-semibold">Unlock it</button>
        </div>
      )}

      {memberships.length === 0 ? (
        <div className="card-surface rounded-2xl p-8 text-center text-sm text-muted-foreground">
          Create a membership first, then you can schedule events for it.{" "}
          <Link to="/create" className="font-semibold text-primary hover:underline">Create one →</Link>
        </div>
      ) : (
        <form onSubmit={create} className="card-surface grid gap-3 rounded-2xl p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold uppercase text-muted-foreground">Community</label>
            <select value={form.membership_id} onChange={(e) => setForm({ ...form, membership_id: e.target.value })}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary">
              {memberships.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Event name</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Friday game night"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Starts</label>
            <input type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Where</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Voice channel #stage"
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Ticket $</label>
              <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Spots</label>
              <input value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} placeholder="∞"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold uppercase text-muted-foreground">Details</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What happens, who it's for, what to bring."
              className="mt-1 w-full resize-none rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" disabled={busy}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60">
              <Plus className="h-3.5 w-3.5" /> {busy ? "Publishing…" : "Publish event"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {events.length === 0 ? (
          <div className="card-surface rounded-2xl p-8 text-center">
            <Calendar className="mx-auto h-9 w-9 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">No events scheduled yet.</p>
          </div>
        ) : events.map((ev) => (
          <div key={ev.id} className="card-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
            <div className="min-w-0">
              <div className="text-sm font-semibold">{ev.title}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {new Date(ev.starts_at).toLocaleString()}{ev.location ? ` · ${ev.location}` : ""}
                {ev.ticket_price_cents > 0 ? ` · $${(ev.ticket_price_cents / 100).toFixed(2)} ticket` : " · Free"}
              </div>
              {ev.description && <p className="mt-1 max-w-xl text-sm text-muted-foreground">{ev.description}</p>}
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs text-muted-foreground">
                <Ticket className="h-3.5 w-3.5" /> {tickets[ev.id] ?? 0}{ev.capacity ? `/${ev.capacity}` : ""}
              </span>
              <button onClick={() => remove(ev.id)} className="rounded-md border border-border p-1.5 text-muted-foreground hover:bg-muted" aria-label="Delete event">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
