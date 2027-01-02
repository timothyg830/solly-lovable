import { useEffect, useState } from "react";
import { Sparkles, Trophy, Server, Layers, X, Play, Users } from "lucide-react";
import { coveredRank, coveredSummary } from "@/lib/account-covered";

type Props = { name: string; memberships: number; servers: number; members?: number };
const SLIDE_MS = 5000;

function useCount(target: number, active: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) { setN(0); return; }
    let raf = 0; const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1200);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active]);
  return n;
}

export function AccountCovered(props: Props) {
  const [open, setOpen] = useState(false);
  const rank = coveredRank(props.memberships);
  return (
    <>
      <button onClick={() => setOpen(true)} className="covered-teaser group relative w-full overflow-hidden rounded-3xl border border-primary/40 p-6 text-left">
        <div className="relative flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary"><Sparkles className="h-4 w-4" /> DisMembership Account Covered</div>
            <h3 className="mt-2 truncate text-2xl font-black"><span className="covered-shine">{props.name}</span>'s year on DisMembership</h3>
            <p className="mt-1 text-sm text-muted-foreground">{props.memberships} memberships · {rank.name} rank — tap to play your recap</p>
          </div>
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition group-hover:scale-110"><Play className="h-6 w-6" /></span>
        </div>
      </button>
      {open && <CoveredStory {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function CoveredStory({ name, memberships, servers, members, onClose }: Props & { onClose: () => void }) {
  const [i, setI] = useState(0);
  const rank = coveredRank(memberships);
  const slides = 5;
  useEffect(() => {
    if (i >= slides) { onClose(); return; }
    const t = setTimeout(() => setI((x) => x + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [i, onClose]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") setI((x) => x + 1); if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1)); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const mCount = useCount(memberships, i === 1);
  const sCount = useCount(members ?? servers, i === 2);

  return (
    <div role="dialog" aria-label="DisMembership Account Covered" className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 backdrop-blur-md">
      <div className="covered-stage relative h-[min(92vh,760px)] w-[min(94vw,430px)] overflow-hidden rounded-[2rem] border border-primary/30 shadow-2xl">
        <div className="covered-blob covered-blob-a" /><div className="covered-blob covered-blob-b" /><div className="covered-blob covered-blob-c" />
        <div className="absolute inset-x-4 top-4 z-20 flex gap-1.5">
          {Array.from({ length: slides }).map((_, n) => (
            <div key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/20">
              <div key={`${n}-${i}`} className={n < i ? "h-full w-full bg-foreground" : n === i ? "covered-progress h-full bg-foreground" : "h-full w-0"} />
            </div>
          ))}
        </div>
        <button onClick={onClose} aria-label="Close recap" className="absolute right-4 top-8 z-30 rounded-full bg-background/40 p-2"><X className="h-4 w-4" /></button>
        <button aria-label="Previous" className="absolute inset-y-0 left-0 z-10 w-1/3" onClick={() => setI((x) => Math.max(0, x - 1))} />
        <button aria-label="Next" className="absolute inset-y-0 right-0 z-10 w-2/3" onClick={() => setI((x) => x + 1)} />

        <div key={i} className="relative z-0 flex h-full flex-col items-center justify-center px-8 text-center">
          {i === 0 && <>
            <Sparkles className="covered-pop h-14 w-14 text-primary" />
            <p className="covered-rise mt-6 text-xs font-bold uppercase tracking-[0.3em] text-primary" style={{ animationDelay: ".2s" }}>DisMembership Account Covered</p>
            <h2 className="covered-rise mt-3 text-4xl font-black leading-tight" style={{ animationDelay: ".45s" }}>Hey <span className="covered-shine">{name}</span>,</h2>
            <p className="covered-rise mt-3 text-lg text-muted-foreground" style={{ animationDelay: ".7s" }}>let's look back at your year on DisMembership.</p>
          </>}
          {i === 1 && <>
            <Layers className="covered-pop h-12 w-12 text-primary" />
            <p className="covered-rise mt-6 text-lg text-muted-foreground">You built</p>
            <div className="covered-pop mt-2 text-8xl font-black tabular-nums" style={{ animationDelay: ".2s" }}>{mCount}</div>
            <p className="covered-rise mt-2 text-xl font-bold" style={{ animationDelay: ".5s" }}>membership{memberships === 1 ? "" : "s"}</p>
          </>}
          {i === 2 && <>
            {members === undefined ? <Server className="covered-pop h-12 w-12 text-primary" /> : <Users className="covered-pop h-12 w-12 text-primary" />}
            <p className="covered-rise mt-6 text-lg text-muted-foreground">{members === undefined ? "Running across" : "Bringing together"}</p>
            <div className="covered-pop mt-2 text-8xl font-black tabular-nums" style={{ animationDelay: ".2s" }}>{sCount}</div>
            <p className="covered-rise mt-2 text-xl font-bold" style={{ animationDelay: ".5s" }}>{members === undefined ? `Discord server${servers === 1 ? "" : "s"}` : `member${members === 1 ? "" : "s"}`}</p>
          </>}
          {i === 3 && <>
            <p className="covered-rise text-lg text-muted-foreground">Your DisMembership rank is</p>
            <div className="covered-spin mt-6 flex h-36 w-36 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_80px_var(--primary)]"><Trophy className="h-16 w-16" /></div>
            <h2 className="covered-pop mt-6 text-5xl font-black" style={{ animationDelay: ".6s" }}><span className="covered-shine">{rank.name}</span></h2>
            {rank.next !== null && <p className="covered-rise mt-3 text-sm text-muted-foreground" style={{ animationDelay: ".9s" }}>{rank.next - memberships} more membership{rank.next - memberships === 1 ? "" : "s"} to level up.</p>}
          </>}
          {i === 4 && <>
            <p className="covered-rise text-xs font-bold uppercase tracking-[0.3em] text-primary">That's a wrap</p>
            <h2 className="covered-rise mt-4 text-3xl font-black" style={{ animationDelay: ".25s" }}><span className="covered-shine">{name}</span></h2>
            <p className="covered-rise mt-3 text-base text-muted-foreground" style={{ animationDelay: ".5s" }}>{coveredSummary(memberships, servers)}</p>
            <div className="covered-rise mt-6 grid w-full grid-cols-3 gap-2" style={{ animationDelay: ".75s" }}>
              {[["Memberships", memberships], [members === undefined ? "Servers" : "Members", members ?? servers], ["Rank", rank.name]].map(([l, v]) => (
                <div key={String(l)} className="rounded-2xl border border-border bg-background/40 p-3"><div className="truncate text-xl font-black">{v}</div><div className="truncate text-[11px] text-muted-foreground">{l}</div></div>
              ))}
            </div>
            <p className="covered-rise mt-6 text-sm font-semibold text-primary" style={{ animationDelay: "1s" }}>Here's to the next one ⚡</p>
          </>}
        </div>
      </div>
    </div>
  );
}
