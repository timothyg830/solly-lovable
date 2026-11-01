import { Check, Users } from "lucide-react";
import type { AiBlueprint } from "@/lib/ai-builder.functions";

export function AiMembershipPreview({ blueprint }: { blueprint: AiBlueprint | null }) {
  return (
    <section aria-label="Membership preview" className="min-w-0">
      <div className="border-b border-border pb-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/15 text-accent"><Users /></div>
        <h2 className="break-words text-2xl font-bold">{blueprint?.name ?? "Your next community"}</h2>
        <p className="mt-2 text-sm text-accent">{blueprint?.tagline ?? "A place to grow together"}</p>
        <p className="mt-4 whitespace-pre-wrap break-words text-sm text-muted-foreground">{blueprint?.description ?? "Your generated membership will appear here."}</p>
      </div>
      {blueprint ? <div className="mt-6 grid gap-4 xl:grid-cols-2">{blueprint.tiers.map((tier, index) => (
        <article key={index} className={`min-w-0 rounded-lg border bg-card p-5 ${tier.featured ? "border-accent" : "border-border"}`}>
          {tier.featured && <p className="mb-2 text-xs font-semibold text-accent">Featured tier</p>}
          <h3 className="break-words font-semibold">{tier.name}</h3>
          <p className="mt-3 text-2xl font-bold">{tier.price === 0 ? "Free" : `$${tier.price}`} {tier.price > 0 && <span className="text-xs font-normal text-muted-foreground">/ month</span>}</p>
          <p className="mt-3 break-words text-sm text-muted-foreground">{tier.description}</p>
          <ul className="mt-4 space-y-3">{tier.perks.map((perk, i) => <li key={i} className="flex gap-2 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><span className="break-words">{perk}</span></li>)}</ul>
        </article>
      ))}</div> : <div className="mt-6 grid grid-cols-2 gap-4" aria-hidden="true">{[1, 2].map(i => <div key={i} className="h-48 rounded-lg border border-dashed border-border bg-muted/20" />)}</div>}
    </section>
  );
}