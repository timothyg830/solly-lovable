export type CoveredRank = { name: string; min: number; next: number | null };

const RANKS = [
  { name: "Spark", min: 0 },
  { name: "Rising", min: 1 },
  { name: "Builder", min: 3 },
  { name: "Star", min: 5 },
  { name: "Legend", min: 10 },
];

export function coveredRank(memberships: number): CoveredRank {
  let i = 0;
  RANKS.forEach((r, idx) => { if (memberships >= r.min) i = idx; });
  return { ...RANKS[i], next: RANKS[i + 1]?.min ?? null };
}

export function coveredSummary(memberships: number, servers: number): string {
  if (memberships === 0) return "Just getting started on DisMembership — the first membership is on its way.";
  return `Ran ${memberships} membership${memberships === 1 ? "" : "s"} across ${servers || 1} Discord server${servers === 1 || servers === 0 ? "" : "s"} on DisMembership.`;
}
