import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { Nav } from "@/components/Nav";

export const Route = createFileRoute("/m_/$slug/apply")({
  component: ApplyPage,
  head: () => ({ meta: [
    { title: "Apply to join the staff — DisMembership" },
    { name: "description", content: "Apply to help run this Discord membership as staff." },
    { property: "og:title", content: "Apply to join the staff on DisMembership" },
    { property: "og:description", content: "Apply to help run this Discord membership as staff." },
  ] }),
});

type Rec = { membership_id: string; name: string; discord_server_name: string | null; is_open: boolean; description: string };

function ApplyPage() {
  const { slug } = Route.useParams();
  const { user, loading } = useAuth();
  const [rec, setRec] = useState<Rec | null | undefined>(undefined);
  const [form, setForm] = useState({ discord: "", motivation: "", experience: "", availability: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    supabase.rpc("get_staff_recruitment", { _slug: slug }).then(({ data }) => setRec((data?.[0] as Rec) ?? null));
  }, [slug]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rec) return;
    setBusy(true);
    const { error } = await supabase.rpc("submit_staff_application", {
      _membership_id: rec.membership_id, _discord_name: form.discord.trim(), _motivation: form.motivation.trim(),
      _experience: form.experience.trim(), _availability: form.availability.trim(),
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    setDone(true);
  };

  const field = "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm";
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-xl px-4 py-12">
        {rec === undefined ? <p className="text-muted-foreground">Loading…</p>
        : !rec ? <p>This membership wasn't found.</p>
        : (
          <div className="card-surface rounded-2xl p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Staff applications</p>
            <h1 className="mt-1 text-2xl font-bold">Help run {rec.name}</h1>
            {rec.discord_server_name && <p className="text-sm text-muted-foreground">{rec.discord_server_name}</p>}
            {rec.description && <p className="mt-4 whitespace-pre-wrap text-sm">{rec.description}</p>}
            {!rec.is_open ? <p className="mt-6 rounded-lg bg-muted p-4 text-sm">Applications are closed right now. Check back later.</p>
            : done ? <p className="mt-6 rounded-lg bg-primary/10 p-4 text-sm">Application sent! The owner will review it and you'll join the staff team if accepted.</p>
            : loading ? null
            : !user ? <Link to="/auth" className="btn-primary mt-6 inline-block rounded-lg px-4 py-2 text-sm font-semibold">Sign in to apply</Link>
            : (
              <form onSubmit={submit} className="mt-6 space-y-4">
                <label className="block text-sm">Discord username<input required maxLength={64} value={form.discord} onChange={(e) => setForm({ ...form, discord: e.target.value })} className={field} /></label>
                <label className="block text-sm">Why do you want to help?<textarea required maxLength={1000} rows={3} value={form.motivation} onChange={(e) => setForm({ ...form, motivation: e.target.value })} className={field} /></label>
                <label className="block text-sm">Relevant experience<textarea required maxLength={1000} rows={3} value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className={field} /></label>
                <label className="block text-sm">Availability<input required maxLength={200} value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} placeholder="e.g. Weekday evenings, EST" className={field} /></label>
                <button disabled={busy} className="btn-primary w-full rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60">{busy ? "Sending…" : "Submit application"}</button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
