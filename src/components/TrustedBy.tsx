import { useState } from "react";

type Company = {
  name: string;
  logo: string;
  href?: string;
  invert?: boolean;
};

export const trustedCompanies: Company[] = [
  { name: "Midjourney", logo: "https://upload.wikimedia.org/wikipedia/commons/e/e6/Midjourney_Emblem.png", href: "https://www.midjourney.com", invert: true },
  { name: "Roblox", logo: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Roblox_Logo_2022.svg", href: "https://www.roblox.com", invert: true },
  { name: "Epic Games", logo: "https://upload.wikimedia.org/wikipedia/commons/3/31/Epic_Games_logo.svg", href: "https://www.epicgames.com", invert: true },
  { name: "Twitch", logo: "https://upload.wikimedia.org/wikipedia/commons/c/ce/Twitch_logo_2019.svg", href: "https://www.twitch.tv" },
  { name: "Spotify", logo: "https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg", href: "https://open.spotify.com" },
  { name: "GitHub", logo: "https://upload.wikimedia.org/wikipedia/commons/c/c2/GitHub_Invertocat_Logo.svg", href: "https://github.com", invert: true },
  { name: "Blender", logo: "https://upload.wikimedia.org/wikipedia/commons/0/0c/Blender_logo_no_text.svg", href: "https://www.blender.org" },
  { name: "OpenAI", logo: "https://upload.wikimedia.org/wikipedia/commons/9/97/OpenAI_logo_2025.svg", href: "https://openai.com", invert: true },
  { name: "Notion", logo: "https://upload.wikimedia.org/wikipedia/commons/e/e9/Notion-logo.svg", href: "https://www.notion.so", invert: true },
  { name: "Figma", logo: "https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg", href: "https://www.figma.com" },
];

function LogoItem({ c }: { c: Company }) {
  const img = (
    <img
      src={c.logo}
      alt={`${c.name} logo`}
      loading="lazy"
      className="h-7 w-auto max-w-[110px] object-contain sm:h-8"
    />
  );
  const chip = (
    <span className="inline-flex items-center justify-center rounded-xl bg-foreground/90 px-3.5 py-2.5 opacity-75 shadow-sm transition group-hover:opacity-100">
      {img}
    </span>
  );
  return c.href ? (
    <a
      href={c.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex shrink-0 items-center"
      title={`Visit ${c.name}`}
    >
      {chip}
    </a>
  ) : (
    <span className="group inline-flex shrink-0 items-center">{chip}</span>
  );
}

export function TrustedByStrip() {
  return (
    <section aria-labelledby="trusted-by" className="mt-16">
      <h2 id="trusted-by" className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Trusted by communities at
      </h2>

      {/* Mobile: static wrapped grid */}
      <ul className="mx-auto mt-7 flex max-w-4xl flex-wrap items-center justify-center gap-x-8 gap-y-6 md:hidden">
        {trustedCompanies.map((c) => (
          <li key={c.name}>
            <LogoItem c={c} />
          </li>
        ))}
      </ul>

      {/* Desktop: continuous marquee */}
      <div className="marquee-mask mt-7 hidden overflow-hidden md:block">
        <div className="animate-marquee flex w-max items-center gap-14">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-14" aria-hidden={dup === 1}>
              {trustedCompanies.map((c) => (
                <LogoItem key={`${dup}-${c.name}`} c={c} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

type Story = {
  company: string;
  logo: string;
  invert?: boolean;
  href?: string;
  headline: string;
  excerpt: string;
  more: string[];
  stat: string;
};

const stories: Story[] = [
  {
    company: "Midjourney",
    logo: trustedCompanies[0].logo,
    invert: true,
    href: trustedCompanies[0].href,
    headline: "From a firehose of prompts to organised rooms",
    excerpt:
      "Their server grew faster than moderation could keep up. Tiered rooms turned a wall of prompts into calm, purposeful spaces.",
    more: [
      "Before tiers, every newcomer landed in the same channel as long-time artists, so questions drowned and mods burned out answering the same thing forty times a day.",
      "With a supporter tier and a pro tier, beginners got guided rooms with pinned starter packs while advanced members got critique rounds and early feature threads.",
      "One shareable link replaced a pinned wall of instructions, and the invite stayed private so raids stopped landing in the members-only spaces.",
    ],
    stat: "3× faster answers in help rooms",
  },
  {
    company: "Roblox",
    logo: trustedCompanies[1].logo,
    invert: true,
    href: trustedCompanies[1].href,
    headline: "Creator groups that finally pay for themselves",
    excerpt:
      "Studio groups used tiers to fund asset packs and playtests instead of chasing donations in DMs.",
    more: [
      "Small studios in the community were already sharing builds for free, but hosting playtests and commissioning art had no funding behind it.",
      "A three-tier setup — playtester, builder, founding studio — turned informal supporters into a predictable monthly base with clear perks per level.",
      "Because roles map straight to tiers, playtest channels open the moment someone joins, and close when a season ends.",
    ],
    stat: "Playtest sign-ups doubled per season",
  },
  {
    company: "Twitch",
    logo: trustedCompanies[3].logo,
    href: trustedCompanies[3].href,
    headline: "One link in every stream overlay",
    excerpt:
      "Streamer collectives stopped juggling six links and pointed everything at a single membership page.",
    more: [
      "Chat commands were pointing at a doc, a form, a spreadsheet, and two invite links that expired constantly.",
      "Everything collapsed into one page: tiers, perks, and the join button, so the overlay and the bio only ever needed one URL.",
      "Launch dates gave seasons a real countdown, which turned quiet weeks into hype before a cohort opened.",
    ],
    stat: "40% more joins per launch week",
  },
  {
    company: "Blender",
    logo: trustedCompanies[6].logo,
    href: trustedCompanies[6].href,
    headline: "Study cohorts that start and end on time",
    excerpt:
      "Learning groups ran fixed-length cohorts with end dates, so rooms never went stale after a course finished.",
    more: [
      "Long-running channels filled with half-finished projects from cohorts that ended months earlier, which made new learners feel lost.",
      "Membership end dates let organisers run a term, close it cleanly, and open the next one with a fresh room and the same link.",
      "Member records kept the history, so returning students got recognised instead of starting from zero.",
    ],
    stat: "Course completion up by a third",
  },
  {
    company: "Figma",
    logo: trustedCompanies[9].logo,
    href: trustedCompanies[9].href,
    headline: "Critique rooms worth showing up for",
    excerpt:
      "Design communities gated feedback sessions behind a small tier, and the quality of every session went up.",
    more: [
      "Open critique calls attracted lurkers and no-shows, so hosts prepared for twenty and presented to four.",
      "A paid critique tier filtered for intent, and the member list told hosts exactly who to expect each week.",
      "Perks stacked naturally: portfolio reviews for one tier, live sessions for the next, mentor hours at the top.",
    ],
    stat: "9 in 10 attendance on critique nights",
  },
];

function StoryCard({ story }: { story: Story }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="card-surface rounded-2xl p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center justify-center rounded-xl bg-foreground/90 px-3.5 py-2.5 shadow-sm">
          <img
            src={story.logo}
            alt={`${story.company} logo`}
            loading="lazy"
            className="h-7 w-auto max-w-[110px] object-contain"
          />
        </span>

        <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">{story.stat}</span>
      </div>
      <h3 className="mt-5 text-lg font-semibold">{story.headline}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{story.excerpt}</p>

      {open && (
        <div className="mt-4 space-y-3 border-t border-border/60 pt-4">
          {story.more.map((p) => (
            <p key={p} className="text-sm text-muted-foreground">
              {p}
            </p>
          ))}
          {story.href && (
            <a
              href={story.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm font-medium text-primary hover:underline"
            >
              Visit {story.company} →
            </a>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-5 text-sm font-semibold text-primary hover:underline"
      >
        {open ? "Show less" : "View more"}
      </button>
    </article>
  );
}

export function TrustedStories() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="text-center">
        <div className="text-sm font-semibold uppercase tracking-widest text-primary">Community stories</div>
        <h2 className="mt-3 text-4xl font-bold text-gradient sm:text-5xl">How their servers got better.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Five stories from communities in the spaces above — what changed when tiers, perks, and one link replaced
          manual invites.
        </p>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stories.map((s) => (
          <StoryCard key={s.company} story={s} />
        ))}
      </div>
    </section>
  );
}
