import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import dashboardScreenshot from "@/assets/dismembership-dashboard.png.asset.json";
import { ArrowRight, ArrowUpRight, Blocks, Check, Link2, Sparkles, Users, Wallet, Bot, Calendar, Plus } from "lucide-react";

const title = "DisMembership — A home for your Discord memberships";
const description = "Create Discord memberships, bring your staff together, and manage perks, members and Stripe payouts in one DisMembership workspace.";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Landing,
});

function Landing() {
  return (
    <div className="landing-refresh min-h-screen">
      <Nav />
      <section className="relative overflow-hidden border-b border-border">
        <div className="mx-auto max-w-6xl px-5 pt-14 text-center sm:px-8 sm:pt-20">
          <p className="inline-flex items-center gap-2 text-xs font-medium text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Made for Discord communities</p>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.12] sm:text-6xl lg:text-7xl">Memberships for Discord.<br /><span className="text-muted-foreground">Your people. Your place.</span></h1>
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">Turn your Discord server into a membership. Create your tiers, bring your team, and share one link with your community.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild><Link to="/auth">Start your membership <ArrowRight /></Link></Button>
            <Button size="lg" variant="outline" asChild><a href="#workspace">Explore the workspace</a></Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Free to start. No credit card required.</p>
          <figure id="workspace" className="relative mx-auto mt-12 max-w-6xl scroll-mt-24 sm:mt-16">
            <img src={dashboardScreenshot.url} width="1440" height="1000" alt="DisMembership creator dashboard showing membership controls, staff tools, daily credits and Account Covered in a new creator workspace" className="block h-auto w-full" fetchPriority="high" />
          </figure>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-medium text-primary">FROM SERVER TO MEMBERSHIP</p><h2 className="mt-3 text-3xl font-semibold sm:text-4xl">A small start. A shared future.</h2></div><p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Keep the community you've built. Give it a place to grow.</p></div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">{[
            {icon: Blocks, step:"01", title:"Make it yours", text:"Name your membership, set up free or paid tiers, and choose the perks that make your server special."},
            {icon: Link2, step:"02", title:"Share your link", text:"Publish your membership page and post its link in Discord, your bio, or wherever your community gathers."},
            {icon: Users, step:"03", title:"Bring everyone together", text:"See who's joined, work with your staff, and keep your memberships moving from one workspace."},
          ].map((item) => <div key={item.step} className="border-t border-border pt-6"><div className="flex items-center justify-between"><item.icon className="h-6 w-6 text-primary" /><span className="text-xs text-muted-foreground">{item.step}</span></div><h3 className="mt-6 text-lg font-semibold">{item.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p></div>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="text-xs font-medium text-primary">ONE CONNECTED WORKSPACE</p><h2 className="mt-3 max-w-xl text-3xl font-semibold sm:text-4xl">Less juggling.<br />More community.</h2>
        <div className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{[
          {icon: Sparkles,title:"Build with AI",text:"Start with an idea, add your references, and preview your membership before publishing."},
          {icon: Users,title:"Work with your staff",text:"Invite teammates, review staff applications, and plan upcoming memberships together."},
          {icon: Wallet,title:"Stripe payouts",text:"Connect your creator account and manage membership payments from your workspace."},
          {icon: Bot,title:"Your Discord, connected",text:"Install DisMembership Bot from your dashboard and bring your membership closer to your server."},
          {icon: Calendar,title:"Plan the next chapter",text:"Review staff proposals, organize tiers, and decide what's ready for your community."},
          {icon: Check,title:"A link of your own",text:"Give every membership a public page with its tiers and perks, ready to share."},
        ].map((f) => <div key={f.title} className="border-t border-border pt-6"><f.icon className="h-5 w-5 text-primary" /><h3 className="mt-4 font-semibold">{f.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p></div>)}</div>
      </section>

      <section aria-labelledby="automatool-review-title" className="border-y border-border bg-surface">
        <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
          <h2 id="automatool-review-title" className="text-xs font-medium text-primary">REVIEWED ON AUTOMATOOL</h2>
          <figure className="mt-6"><blockquote className="text-xl font-medium leading-relaxed sm:text-2xl">“Tried Solly to add paid tiers to my Discord, setup was straightforward and it handles Stripe billing and role gating without fuss”</blockquote><figcaption className="mt-6 text-sm">— IceBreaker <span className="text-muted-foreground">on Automatool</span></figcaption></figure>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="text-3xl font-semibold">A few things you might wonder.</h2>
        <div className="mt-8">{[
          {q:"Do I need DisMembership Bot to get started?",a:"No. You can create and share a membership without installing a bot. DisMembership Bot is available separately from the dashboard."},
          {q:"Can my staff help manage memberships?",a:"Yes. Invite your staff to collaborate and propose plans. The owner stays in charge of reviewing proposals."},
          {q:"Can I edit my membership after publishing?",a:"Yes. Update membership details, tiers and perks from your dashboard."},
        ].map((f) => <details key={f.q} className="group border-b border-border py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{f.q}<Plus className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-45" /></summary><p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">{f.a}</p></details>)}</div>
      </section>

      <section className="border-y border-border bg-surface"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-14 sm:px-8"><div><p className="text-xs text-primary">YOUR NEXT CHAPTER</p><h2 className="mt-3 text-3xl font-semibold">Make room for your community.</h2></div><Button asChild size="lg"><Link to="/auth">Start with DisMembership <ArrowRight /></Link></Button></div></section>
      <SiteFooter>
        <section aria-labelledby="bigboldapps-title" className="mb-10 flex flex-wrap items-center justify-between gap-5 border-b border-border pb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">We also made</p>
            <h2 id="bigboldapps-title" className="mt-2 text-2xl font-bold">BIGBOLDAPPS</h2>
            <p className="mt-2 text-sm text-muted-foreground">Our startup platform.</p>
          </div>
          <Button variant="outline" asChild>
            <a href="https://app-clubhouse-grow.lovable.app" target="_blank" rel="noopener noreferrer">Explore BIGBOLDAPPS <ArrowUpRight /></a>
          </Button>
        </section>
        <div className="mb-10 flex flex-wrap items-center justify-center gap-4">
          {/* tinystartups · Launched on Tiny Startups */}
          <a
            href="https://www.tinystartups.com/startup/solly"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-foreground no-underline"
          >
            <Sparkles className="h-8 w-8 text-primary" />
            <span className="flex flex-col" >
              <span
                className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em]"
                
              >
                Launched on
              </span>
              <span className="text-[22px] font-extrabold ">Tiny Startups</span>
              <span className="mt-1 text-[11px] text-muted-foreground" >
                tinystartups.com
              </span>
            </span>
          </a>

          {/* Startup Fame featured badge */}
          <a
            href="https://startupfa.me/s/solly-grow-your-community.lovable.app-102?utm_source=solly-grow-your-community.lovable.app"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center"
          >
            <img
              src="https://startupfa.me/badges/featured/default.webp"
              alt="DisMembership - Featured on Startup Fame"
              width="171"
              height="54"
            />
          </a>

          {/* Idea Kiln featured badge */}
          <a
            href="https://ideakiln.com/ideas/solly"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center"
          >
            <img
              src="https://ideakiln.com/light.svg"
              alt="Featured on Idea Kiln"
              width="200"
              height="54"
            />
          </a>


          {/* BuiltByIndies featured badge */}
          <a
            href="https://builtbyindies.com/products/solly?utm_source=badge&utm_medium=embed&utm_campaign=live"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center"
          >
            <img
              src="https://builtbyindies.com/badge/d5260ff4-1f24-46b4-815c-3b5ba745312c.svg"
              alt="BuiltByIndies"
              width="250"
              height="60"
            />
          </a>

          {/* Product Hunt embed badge */}
          <a
            href="https://www.producthunt.com/products/solly?embed=true&utm_source=embed&utm_medium=post_embed"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 no-underline"
          >
            <img
              src="https://ph-files.imgix.net/7558d5c5-a474-471a-af71-5953598652ef.png?auto=compress,format&codec=mozjpeg&cs=strip&fit=crop&h=80&w=80"
              alt="DisMembership on Product Hunt"
              width="48"
              height="48"
              className="rounded-lg object-cover"
            />
            <span className="flex flex-col text-left">
              <span className="text-[15px] font-semibold leading-tight">DisMembership</span>
              <span className="mt-0.5 text-[13px] text-muted-foreground leading-snug">Memberships for Discord servers</span>
            </span>
            <span
              className="ml-2 inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-primary-foreground bg-primary"
            >
              Check it out on Product Hunt →
            </span>
          </a>
        </div>
      </SiteFooter>
    </div>
  );
}
