import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SollyLogo } from "./SollyLogo";
import { useAuth } from "@/lib/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function Nav() {
  const { user, loading } = useAuth();
  const [avatar, setAvatar] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { setAvatar(null); return; }
    supabase.from("profiles").select("avatar_url").eq("id", user.id).maybeSingle()
      .then(({ data }) => setAvatar(data?.avatar_url ?? null));
  }, [user]);

  return (
    <header className="sticky top-0 z-40 glass border-b border-border/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link to="/"><SollyLogo /></Link>
        <nav className="flex items-center gap-2">
          <Link
            to="/discover"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline"
          >
            Discover
          </Link>
          <Link
            to="/community"
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline"
          >
            Community
          </Link>
          {!loading && user ? (
            <>
              <Link to="/dashboard" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline">Dashboard</Link>
              <Link to="/settings" aria-label="Account settings" className="rounded-full">
                {avatar ? (
                  <img src={avatar} alt="Your profile picture" className="h-9 w-9 rounded-full border border-border object-cover" />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold uppercase">
                    {(user.email ?? "S").slice(0, 1)}
                  </span>
                )}
              </Link>
              <button
                onClick={async () => { await supabase.auth.signOut(); window.location.href = "/"; }}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >Sign out</button>
            </>
          ) : (
            <>
              <Link to="/auth" className="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:px-3">Sign in</Link>
              <Link to="/auth" className="btn-primary whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold sm:px-4">Get started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
