import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const DISMISS_KEY = "dismembership-rebrand-announcement-v1";

export function RebrandAnnouncement() {
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    try { setOpen(sessionStorage.getItem(DISMISS_KEY) !== "dismissed"); }
    catch { setOpen(true); }
  }, []);

  const dismiss = () => {
    setOpen(false);
    try { sessionStorage.setItem(DISMISS_KEY, "dismissed"); }
    catch { /* Dismissal still works for this visit. */ }
  };

  return <Dialog open={open} onOpenChange={(next) => { if (!next) dismiss(); }}>
    <DialogContent className="w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl border-primary/30 p-6 sm:p-8">
      <DialogHeader className="text-center sm:text-center">
        <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary"><Sparkles className="h-4 w-4" /> A new name. The same community.</p>
        <DialogTitle className="pt-3 text-2xl font-bold sm:text-3xl">Solly is now DisMembership</DialogTitle>
        <DialogDescription className="pt-2 leading-relaxed">A name made for Discord memberships. Your account, memberships, staff and existing links stay the same.</DialogDescription>
      </DialogHeader>
      <div key={replay} className="rebrand-stage relative my-2 flex h-36 items-center justify-center overflow-hidden rounded-xl border border-primary/20 bg-primary/10" data-paused={paused} aria-label="Solly transforms into DisMembership">
        <span className="rebrand-old absolute text-4xl font-bold tracking-tight text-muted-foreground" aria-hidden="true">Solly</span>
        <span className="rebrand-flash absolute h-24 w-24 rounded-full bg-primary/20" aria-hidden="true" />
        <span className="rebrand-new relative text-2xl font-bold tracking-tight text-primary sm:text-4xl" aria-hidden="true">DisMembership</span>
      </div>
      <div className="flex justify-center gap-2 motion-reduce:hidden">
        <Button variant="ghost" size="sm" onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}{paused ? "Resume animation" : "Pause animation"}</Button>
        <Button variant="ghost" size="sm" onClick={() => { setPaused(false); setReplay(replay + 1); }}><RotateCcw /> Replay animation</Button>
      </div>
      <p className="text-center text-sm text-muted-foreground">Same blue. Same Thunder. A new chapter together.</p>
      <Button onClick={dismiss} className="w-full">Explore DisMembership <ArrowRight /></Button>
    </DialogContent>
  </Dialog>;
}