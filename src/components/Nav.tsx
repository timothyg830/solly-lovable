import { Link } from "@tanstack/react-router";
import { SollyLogo } from "./SollyLogo";
import { useAuth } from "@/lib/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function Nav() {
  const { user, loading } = useAuth();
  return (
    <header className="sticky top-0 z-40 glass border-b border-border/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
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
              <button
                onClick={async () => { await supabase.auth.signOut(); window.location.href = "/"; }}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >Sign out</button>
            </>
          ) : (
            <>
              <Link to="/auth" className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">Sign in</Link>
              <Link to="/auth" className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold">Get started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
