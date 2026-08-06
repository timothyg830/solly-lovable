import { Link } from "@tanstack/react-router";
import { Nav } from "./Nav";
import { SiteFooter } from "./SiteFooter";
import type { SitePage } from "@/lib/site-pages";
import { Check } from "lucide-react";

export function MarketingPage({ page }: { page: SitePage }) {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-4xl px-6 pt-16 pb-24">
        <div className="text-sm font-semibold uppercase tracking-widest text-primary">{page.eyebrow}</div>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-gradient sm:text-5xl">{page.heading}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{page.intro}</p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {page.sections.map((s) => (
            <section key={s.title} className="card-surface rounded-2xl p-6">
              <h2 className="text-lg font-semibold">{s.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-border bg-surface/60 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Highlights</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {page.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12">
          <Link to={page.cta.to} className="btn-primary inline-flex rounded-xl px-6 py-3 text-base font-semibold">
            {page.cta.label}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function pageHead(page: SitePage) {
  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.description },
      { property: "og:title", content: page.title },
      { property: "og:description", content: page.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
