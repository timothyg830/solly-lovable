import { Sparkles, Trophy, Server, Layers } from "lucide-react";
import { coveredRank, coveredSummary } from "@/lib/account-covered";

export function AccountCovered({ name, memberships, servers, members }: { name: string; memberships: number; servers: number; members?: number }) {
  const rank = coveredRank(memberships);
  return (
    <section className="relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/20 via-surface to-accent/15 p-6">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
        <Sparkles className="h-4 w-4" /> Solly Account Covered
      </div>
      <h3 className="mt-2 text-2xl font-black"><span className="covered-shine">{name}</span></h3>
      <p className="mt-1 text-sm text-muted-foreground">{coveredSummary(memberships, servers)}</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat icon={<Layers className="h-4 w-4" />} label="Memberships" value={memberships} />
        <Stat icon={<Server className="h-4 w-4" />} label={members === undefined ? "Servers" : "Members"} value={members ?? servers} />
        <Stat icon={<Trophy className="h-4 w-4" />} label="Rank" value={rank.name} />
      </div>
      {rank.next !== null && (
        <p className="mt-3 text-xs text-muted-foreground">{rank.next - memberships} more membership{rank.next - memberships === 1 ? "" : "s"} to the next rank.</p>
      )}
    </section>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-background/50 p-3">
      <div className="flex items-center gap-1 text-primary">{icon}</div>
      <div className="mt-1 truncate text-lg font-bold">{value}</div>
      <div className="truncate text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}
