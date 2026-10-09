import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Copy, Link2, Trash2, Users, Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { StaffChat } from "@/components/StaffChat";

type Mem = { id: string; slug: string; name: string };
type Invite = { id: string; token: string; expires_at: string };
type Staff = { id: string; user_id: string; created_at: string; name?: string };

export function CollaborateView({ memberships, userId }: { memberships: Mem[]; userId?: string }) {
  const [selected, setSelected] = useState<string>(memberships[0]?.id ?? "");
  const [invites, setInvites] = useState<Invite[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [staffOf, setStaffOf] = useState<Mem[]>([]);
  const [busy, setBusy] = useState(false);

  const load = async (mid: string) => {
    if (!mid) return;
    const [{ data: inv }, { data: st }] = await Promise.all([
      supabase.from("membership_staff_invites").select("id,token,expires_at").eq("membership_id", mid).eq("revoked", false).gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }),
      supabase.from("membership_staff").select("id,user_id,created_at").eq("membership_id", mid),
    ]);
    const rows = (st ?? []) as Staff[];
    if (rows.length) {
      const { data: profs } = await supabase.from("profiles").select("id,display_name,username").in("id", rows.map((r) => r.user_id));
      rows.forEach((r) => { const p = profs?.find((x) => x.id === r.user_id); r.name = p?.display_name || p?.username || "Staff member"; });
    }
    setInvites(inv ?? []);
    setStaff(rows);
  };

  useEffect(() => { load(selected); }, [selected]);
  useEffect(() => {
    if (!userId) return;
    (async () => {
      const { data } = await supabase.from("membership_staff").select("membership_id").eq("user_id", userId);
      const ids = (data ?? []).map((d) => d.membership_id);
      if (!ids.length) return setStaffOf([]);
      const { data: ms } = await supabase.from("memberships").select("id,slug,name").in("id", ids);
      setStaffOf(ms ?? []);
    })();
  }, [userId]);

  const linkFor = (t: string) => `${window.location.origin}/staff-invite/${t}`;

  const createInvite = async () => {
    if (!selected || !userId) return;
    setBusy(true);
    const { data, error } = await supabase.from("membership_staff_invites").insert({ membership_id: selected, created_by: userId }).select("id,token,expires_at").single();
    setBusy(false);
    if (error) return toast.error(error.message);
    await navigator.clipboard.writeText(linkFor(data.token)).catch(() => {});
    toast.success("Staff invite link created and copied");
    load(selected);
  };

  const revoke = async (id: string) => {
    const { error } = await supabase.from("membership_staff_invites").update({ revoked: true }).eq("id", id);
    if (error) return toast.error(error.message);
    load(selected);
  };
  const removeStaff = async (id: string) => {
    const { error } = await supabase.from("membership_staff").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Staff member removed");
    load(selected);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">Collaborate</h1>
          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">New</span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Invite your staff with a link so they can edit your membership with you — tiers, perks, details and launch dates. Payouts and deleting stay with you.</p>
      </div>

      {memberships.length === 0 ? (
        <div className="card-surface rounded-2xl p-6 text-sm text-muted-foreground">Create a membership first to invite staff.</div>
      ) : (
        <section className="card-surface rounded-2xl p-6">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-medium text-muted-foreground">Membership</label>
              <select value={selected} onChange={(e) => setSelected(e.target.value)} className="mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm">
                {memberships.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <button onClick={createInvite} disabled={busy} className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60">
              <Link2 className="h-4 w-4" /> {busy ? "Creating…" : "Create staff invite link"}
            </button>
          </div>

          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active invite links (valid 7 days)</h3>
          <div className="mt-2 space-y-2">
            {invites.length === 0 && <p className="text-sm text-muted-foreground">No active links.</p>}
            {invites.map((i) => (
              <div key={i.id} className="flex items-center gap-2 rounded-xl border border-border bg-surface/50 px-3 py-2">
                <code className="flex-1 truncate text-xs">{linkFor(i.token)}</code>
                <button onClick={() => { navigator.clipboard.writeText(linkFor(i.token)); toast.success("Copied"); }} className="rounded-lg border border-border p-1.5 hover:bg-muted" title="Copy"><Copy className="h-3.5 w-3.5" /></button>
                <button onClick={() => revoke(i.id)} className="rounded-lg border border-border p-1.5 text-muted-foreground hover:text-destructive" title="Revoke"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>

          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Staff</h3>
          <div className="mt-2 space-y-2">
            {staff.length === 0 && <p className="text-sm text-muted-foreground">No staff yet — share an invite link.</p>}
            {staff.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface/50 px-3 py-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="flex-1 text-sm">{s.name}</span>
                <span className="text-xs text-muted-foreground">Editor</span>
                <button onClick={() => removeStaff(s.id)} className="rounded-lg border border-border px-2 py-1 text-xs hover:text-destructive">Remove</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <StaffChat memberships={[...memberships, ...staffOf.filter((s) => !memberships.some((m) => m.id === s.id))]} userId={userId} />

      <section className="card-surface rounded-2xl p-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Memberships you staff</h3>
        <div className="mt-2 space-y-2">
          {staffOf.length === 0 && <p className="text-sm text-muted-foreground">You're not staff on anyone else's membership yet.</p>}
          {staffOf.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface/50 px-3 py-2">
              <span className="flex-1 text-sm font-medium">{m.name}</span>
              <Link to="/m/$slug/edit" params={{ slug: m.slug }} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs hover:bg-muted"><Pencil className="h-3 w-3" /> Edit</Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
