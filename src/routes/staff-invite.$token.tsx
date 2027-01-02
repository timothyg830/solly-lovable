import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { Nav } from "@/components/Nav";

export const Route = createFileRoute("/staff-invite/$token")({
  component: StaffInvite,
  head: () => ({
    meta: [
      { title: "Join as staff — DisMembership" },
      { name: "description", content: "You've been invited to help edit a DisMembership membership as staff." },
      { property: "og:title", content: "You're invited to collaborate on DisMembership" },
      { property: "og:description", content: "Accept the invite to edit this membership together." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function StaffInvite() {
  const { token } = Route.useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc("accept_staff_invite", { _token: token });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("You're now staff on this membership");
    navigate({ to: "/m/$slug/edit", params: { slug: data as string } });
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-md px-6 py-20 text-center">
        <div className="card-surface rounded-2xl p-8">
          <h1 className="text-2xl font-bold">You're invited to collaborate</h1>
          <p className="mt-2 text-sm text-muted-foreground">Accept to become staff and edit this membership's tiers, perks and details.</p>
          {loading ? null : user ? (
            <button onClick={accept} disabled={busy} className="btn-primary mt-6 w-full rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60">
              {busy ? "Joining…" : "Accept invite"}
            </button>
          ) : (
            <Link to="/auth" className="btn-primary mt-6 inline-block w-full rounded-xl px-5 py-3 text-sm font-semibold">Sign in to accept</Link>
          )}
        </div>
      </main>
    </div>
  );
}
