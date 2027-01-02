import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { MessageCircle, Users, Mic, Calendar, Sparkles, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/community")({
  head: () => ({ meta: [
    { title: "DisMembership community — meet Discord creators" },
    { name: "description", content: "Meet community owners, share launches and help shape DisMembership in our Discord community." },
    { property: "og:title", content: "DisMembership community — meet Discord creators" },
    { property: "og:description", content: "Meet community owners, share launches and help shape DisMembership in our Discord community." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CommunityPage,
});

function CommunityPage() {
  return (
    <div className="min-h-screen">
      <Nav />

      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-4xl px-6 pt-20 pb-28 text-center">
          <div className="animate-fade-up">
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-muted-foreground">
              <MessageCircle className="h-3.5 w-3.5 text-accent" />
              Join the conversation
            </div>
            <h1 className="mx-auto max-w-3xl text-4xl font-black tracking-tight text-gradient sm:text-6xl">
              The DisMembership community
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              A Discord server built for creators, community leaders, and DisMembership power users. Ask questions, share launches, and help shape the product.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, title: "Meet other creators", desc: "Connect with people growing Discord communities just like yours." },
              { icon: Mic, title: "Voice hangouts", desc: "Jump into casual voice channels, AMAs, and feedback sessions." },
              { icon: Calendar, title: "Launch events", desc: "Get early access to new features and celebrate member milestones." },
              { icon: Sparkles, title: "Shape DisMembership", desc: "Vote on feature requests and suggest what we build next." },
            ].map((item) => (
              <div key={item.title} className="card-surface rounded-2xl p-6 text-left">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 rounded-3xl border border-border bg-surface/80 p-8 sm:p-12">
            <h2 className="text-2xl font-bold text-gradient sm:text-3xl">Ready to join?</h2>
            <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
              Click the button below to jump into the DisMembership Discord server. Everyone is welcome.
            </p>
            <a
              href="https://discord.gg/sSDKhrN9x"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-8 inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-base font-semibold"
            >
              Join Discord server
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-8">
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
              ← Back to home
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        DisMembership · Memberships for Discord communities
      </footer>
    </div>
  );
}
