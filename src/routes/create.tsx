import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Users, HeartHandshake, ArrowRight, Check } from "lucide-react";

export const Route = createFileRoute("/create")({
  component: CreateChooser,
  head: () => ({
    meta: [
      { title: "Create on DisMembership — membership or fundraiser" },
      { name: "description", content: "Start a recurring Discord membership with tiers and perks, or launch a goal-based fundraiser with rewards on DisMembership." },
      { property: "og:title", content: "Create on DisMembership" },
      { property: "og:description", content: "Pick what you're launching: a membership with tiers, or a fundraiser with a goal and rewards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function CreateChooser() {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="text-center text-4xl font-black text-gradient">What are you launching?</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted-foreground">
          Memberships earn every month. Fundraisers raise toward one big goal. You can run both.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <Link to="/new" className="card-surface group rounded-3xl p-7 transition hover:border-primary">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl btn-primary">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-xl font-bold">Membership</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Recurring tiers for your Discord server, packed with perks and one shareable DisMembership link.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
              {["Monthly paid or free tiers", "Perks per tier", "Auto Discord invite for members", "Launch date + limited-time options"].map((t) => (
                <li key={t} className="flex items-start gap-1.5"><Check className="mt-0.5 h-3 w-3 text-accent" />{t}</li>
              ))}
            </ul>
            <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Create membership <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link to="/fundraisers/new" className="card-surface group rounded-3xl p-7 transition hover:border-accent">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-xl font-bold">Fundraiser</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Kickstarter-style campaign with a funding goal, reward tiers and a deadline.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground">
              {["Funding goal + live progress bar", "Reward tiers with claim limits", "Deadline countdown", "Requires a connected Stripe account & business details"].map((t) => (
                <li key={t} className="flex items-start gap-1.5"><Check className="mt-0.5 h-3 w-3 text-accent" />{t}</li>
              ))}
            </ul>
            <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-accent">
              Create fundraiser <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          Looking for something to support? <Link to="/discover" className="font-semibold text-primary hover:underline">Browse the directory →</Link>
        </p>
      </main>
    </div>
  );
}
