export const JOBS_CONTACT_EMAIL = "timgboluaje@gmail.com";

export type JobRole = {
  title: string;
  team: string;
  blurb: string;
  tags: string[];
  base: number; // annual base for the mid level, in USD thousands
};

export type Job = {
  id: string;
  title: string;
  team: string;
  level: string;
  blurb: string;
  tags: string[];
  salary: string;
  hours: string;
};

const roles: JobRole[] = [
  { title: "Product Engineer", team: "Product", blurb: "Ship membership features end to end — tiers, perks, and the pages members actually see.", tags: ["React", "TypeScript"], base: 120 },
  { title: "Frontend Engineer", team: "Product", blurb: "Own the smooth, dark, Discord-native interface creators live in every day.", tags: ["React", "CSS"], base: 115 },
  { title: "Backend Engineer", team: "Platform", blurb: "Build the membership, tier, and payout logic that has to be right every single time.", tags: ["Node", "Postgres"], base: 125 },
  { title: "Payments Engineer", team: "Payments", blurb: "Keep creator payouts flowing: Stripe accounts, subscriptions, webhooks, and refunds.", tags: ["Stripe", "Webhooks"], base: 135 },
  { title: "Discord Bot Engineer", team: "Integrations", blurb: "Make tier-to-role handouts instant and reliable across thousands of servers.", tags: ["Discord API", "Node"], base: 120 },
  { title: "Integrations Engineer", team: "Integrations", blurb: "Connect DisMembership to the apps communities already run — calendars, notes, automations.", tags: ["APIs", "OAuth"], base: 118 },
  { title: "Security Engineer", team: "Platform", blurb: "Guard invite links, member lists, and payment data with row-level rigour.", tags: ["AppSec", "RLS"], base: 140 },
  { title: "Data Engineer", team: "Data", blurb: "Turn joins, churn, and pledges into numbers creators can act on.", tags: ["SQL", "Pipelines"], base: 125 },
  { title: "Data Analyst", team: "Data", blurb: "Answer the questions behind growth: which tiers convert, which perks keep people.", tags: ["SQL", "Dashboards"], base: 100 },
  { title: "Product Designer", team: "Design", blurb: "Design flows a first-time creator finishes in under five minutes.", tags: ["Figma", "Prototyping"], base: 115 },
  { title: "Brand Designer", team: "Design", blurb: "Give DisMembership a look that fits beside the servers it lives in.", tags: ["Identity", "Motion"], base: 105 },
  { title: "Design Engineer", team: "Design", blurb: "Live in the space between Figma and production and make both better.", tags: ["React", "Design systems"], base: 120 },
  { title: "Community Manager", team: "Community", blurb: "Run the DisMembership server: office hours, launches, and creator spotlights.", tags: ["Discord", "Events"], base: 85 },
  { title: "Creator Partnerships Manager", team: "Growth", blurb: "Bring in community owners and help them launch a membership worth paying for.", tags: ["Partnerships", "Outreach"], base: 95 },
  { title: "Support Specialist", team: "Support", blurb: "Answer creators fast, in plain language, and fix the cause not the ticket.", tags: ["Support", "Docs"], base: 75 },
  { title: "Trust & Safety Specialist", team: "Trust & Safety", blurb: "Keep school and youth servers safe with moderation defaults that hold.", tags: ["Moderation", "Policy"], base: 90 },
  { title: "Technical Writer", team: "Docs", blurb: "Write guides creators finish, not documentation they abandon.", tags: ["Docs", "Guides"], base: 90 },
  { title: "Content Marketer", team: "Growth", blurb: "Tell real community stories that make owners want their own DisMembership link.", tags: ["Writing", "SEO"], base: 90 },
  { title: "Growth Marketer", team: "Growth", blurb: "Find the channels where community owners already hang out, and show up well.", tags: ["Paid", "Lifecycle"], base: 100 },
  { title: "Solutions Engineer", team: "Growth", blurb: "Help big servers and schools move onto DisMembership without losing a member.", tags: ["Onboarding", "Migration"], base: 110 },
  { title: "QA Engineer", team: "Platform", blurb: "Break checkout, joins, and payouts before a creator ever can.", tags: ["Testing", "Automation"], base: 100 },
  { title: "Operations Associate", team: "Operations", blurb: "Keep payouts, billing questions, and internal tooling tidy as we grow.", tags: ["Ops", "Finance"], base: 85 },
];

const levels = [
  { name: "Intern", mult: 0.35, hours: "Part-time, 20h/week" },
  { name: "Junior", mult: 0.75, hours: "Full-time" },
  { name: "Senior", mult: 1.25, hours: "Full-time" },
  { name: "Lead", mult: 1.55, hours: "Full-time" },
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const jobs: Job[] = roles.flatMap((role) =>
  levels.map((lvl) => {
    const low = Math.round(role.base * lvl.mult);
    const high = Math.round(low * 1.2);
    return {
      id: `${slugify(role.title)}-${slugify(lvl.name)}`,
      title: `${lvl.name} ${role.title}`,
      team: role.team,
      level: lvl.name,
      blurb: role.blurb,
      tags: role.tags,
      salary: lvl.name === "Intern" ? `$${low}k pro-rata` : `$${low}k – $${high}k`,
      hours: lvl.hours,
    };
  }),
);

export const jobTeams = Array.from(new Set(jobs.map((j) => j.team))).sort();
export const jobLevels = levels.map((l) => l.name);

export function applyMailto(job: Job) {
  const subject = `Application — ${job.title} (Remote) at DisMembership`;
  const body = [
    `Hi Timothy,`,
    ``,
    `I'd like to apply for the ${job.title} role on the ${job.team} team (remote).`,
    ``,
    `About me:`,
    `Links (portfolio / GitHub / community you run):`,
    `Time zone:`,
    ``,
    `Thanks,`,
  ].join("\n");
  return `mailto:${JOBS_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
