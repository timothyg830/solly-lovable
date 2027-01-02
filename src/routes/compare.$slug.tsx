import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { ComparisonStories } from "@/components/ComparisonStories";
import { comparisonStories } from "@/lib/comparison-stories";

export const Route = createFileRoute("/compare/$slug")({
  loader: ({ params }) => {
    const story = comparisonStories.find((item) => item.slug === params.slug);
    if (!story) throw notFound();
    return story;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.title ?? "Comparison not found — DisMembership" },
      { name: "description", content: loaderData?.description ?? "Explore DisMembership membership comparison stories." },
      { property: "og:title", content: loaderData?.title ?? "Comparison not found — DisMembership" },
      { property: "og:description", content: loaderData?.description ?? "Explore DisMembership membership comparison stories." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparisonStoryPage,
});

function ComparisonStoryPage() {
  const story = Route.useLoaderData();
  return (
    <div className="min-h-screen">
      <Nav />
      <main>
        <header className="border-b border-border">
          <div className="mx-auto max-w-4xl px-6 py-12 sm:py-20">
            <Button variant="link" asChild className="h-auto p-0 text-muted-foreground"><Link to="/"><ArrowLeft /> Back to DisMembership</Link></Button>
            <p className="mt-10 text-xs font-semibold uppercase text-accent">Comparison story · {story.name}</p>
            <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">{story.title}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">{story.description}</p>
            <p className="mt-6 text-xs leading-relaxed text-muted-foreground">DisMembership editorial · Illustrative community scenario, not a customer testimonial or a measured migration result. Sources checked December 1, 2026.</p>
          </div>
        </header>
        <article className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
          <div className="border-l-2 border-accent pl-6">
            <h2 className="text-sm font-semibold text-accent">The short answer</h2>
            <p className="mt-3 text-lg leading-relaxed">{story.takeaway}</p>
          </div>
          <div className="mt-12 space-y-12">
            {story.sections.map((section, index) => (
              <section key={section.title}>
                <p className="font-mono text-xs text-accent">0{index + 1}</p>
                <h2 className="mt-3 text-2xl font-semibold">{section.title}</h2>
                <div className="mt-5 space-y-5">{section.paragraphs.map((paragraph) => <p key={paragraph} className="leading-8 text-muted-foreground">{paragraph}</p>)}</div>
              </section>
            ))}
          </div>
          <aside className="mt-12 border-t border-border pt-8" aria-label="Official sources">
            <h2 className="text-lg font-semibold">Read the official sources</h2>
            <ul className="mt-4 space-y-4">{story.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 text-sm text-accent underline-offset-4 hover:underline">{source.label}<ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0" /></a></li>)}</ul>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Features and terms can change. Verify payment availability, permissions, and access behaviour for your own account before launching or switching platforms. No affiliation or endorsement is implied.</p>
          </aside>
          <div className="mt-10 flex flex-wrap gap-3"><Button asChild><Link to="/auth">Create a DisMembership membership <ArrowUpRight /></Link></Button><Button variant="outline" asChild><Link to="/features">Explore DisMembership features</Link></Button></div>
        </article>
        <ComparisonStories />
      </main>
      <SiteFooter />
    </div>
  );
}