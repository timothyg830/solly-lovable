import { Link } from "@tanstack/react-router";
import { footerLinks } from "@/lib/site-pages";

export function SiteFooter({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="border-t border-border/60 py-12">
      <div className="mx-auto max-w-6xl px-6">
        {children}
        <nav aria-label="All pages" className="grid gap-x-6 gap-y-2.5 sm:grid-cols-3 lg:grid-cols-4">
          <Link to="/desktop" className="text-sm text-muted-foreground transition hover:text-foreground">Desktop app</Link>
          <Link to="/brand-kit" className="text-sm text-muted-foreground transition hover:text-foreground">Brand kit</Link>
          {footerLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-sm text-muted-foreground transition hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-10 border-t border-border/60 pt-6 text-center text-sm text-muted-foreground">
          DisMembership · Memberships for Discord communities
        </div>
      </div>
    </footer>
  );
}
