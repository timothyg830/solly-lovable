import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { comparisonStories } from "@/lib/comparison-stories";

export function ComparisonStories() {
  return (
    <section aria-labelledby="comparison-stories-title" className="border-y border-border bg-surface/40">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <p className="text-xs font-semibold uppercase text-accent">Comparison stories</p>
        <h2 id="comparison-stories-title" className="mt-3 text-3xl font-bold sm:text-4xl">DisMembership, or another way?</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">Different communities need different tools. Follow three detailed scenarios through the offer, the setup, and the decision.</p>
        <p className="mt-3 text-xs text-muted-foreground">Illustrative scenarios, not customer testimonials. Competitor details are linked to official sources.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {comparisonStories.map((story, index) => (
            <article key={story.slug} className="flex flex-col rounded-lg border border-border bg-background p-6">
              <div className="flex items-center justify-between gap-3"><p className="text-lg font-semibold">DisMembership <span className="text-muted-foreground">vs.</span> {story.name}</p><span className="font-mono text-sm text-accent">0{index + 1}</span></div>
              <p className="mt-5 text-xs font-medium text-accent">{story.category}</p>
              <h3 className="mt-3 text-xl font-semibold leading-snug">{story.title.split(": ")[1]}</h3>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{story.description}</p>
              <Button variant="link" asChild className="mt-6 h-auto justify-start whitespace-normal p-0 text-accent">
                <Link to="/compare/$slug" params={{ slug: story.slug }}>Read the full {story.name} story <ArrowUpRight /></Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}