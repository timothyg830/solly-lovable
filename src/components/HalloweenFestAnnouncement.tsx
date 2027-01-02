import { useEffect, useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HALLOWEEN_DISMISS_KEY, SOLLY_SHARE_URL, useHalloweenFest } from "@/lib/halloween-fest";

export function HalloweenFestAnnouncement({ enabled = true }: { enabled?: boolean }) {
  const active = useHalloweenFest();
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let hidden = false;
    try { hidden = localStorage.getItem(HALLOWEEN_DISMISS_KEY) === "true"; } catch { /* Storage may be unavailable. */ }
    setOpen(enabled && active && !hidden && !dismissed);
  }, [enabled, active, dismissed]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SOLLY_SHARE_URL);
      toast.success("DisMembership link copied — share it with your friends!");
    } catch { toast.error("Couldn’t copy the link. You can select it below."); }
  };

  const share = async () => {
    if (!navigator.share) { await copy(); return; }
    try {
      await navigator.share({ title: "Halloween Fest — DisMembership", text: "Join me on DisMembership this Halloween Fest! Build a membership for your Discord community.", url: SOLLY_SHARE_URL });
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) await copy();
    }
  };

  const dontShowAgain = () => {
    try { localStorage.setItem(HALLOWEEN_DISMISS_KEY, "true"); } catch { /* Keep the dismissal for this visit. */ }
    setDismissed(true);
    setOpen(false);
  };

  return (
    <Dialog open={open && active && enabled} onOpenChange={setOpen}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-lg border-fest/40 p-6 sm:p-8">
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-12 w-12 text-fest">
          <path d="M24 13c-5-6-14-3-17 4-5 12 1 25 10 25 3 0 5-2 7-2s4 2 7 2c9 0 15-13 10-25-3-7-12-10-17-4Z" stroke="currentColor" strokeWidth="2" />
          <path d="M24 13V6l5-2M15 21l6 5h-8l2-5Zm18 0-6 5h8l-2-5ZM14 32l5 4 5-4 5 4 5-4" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <DialogHeader className="text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-fest">Until October 30, 2026</p>
          <DialogTitle className="text-3xl tracking-normal">Halloween Fest</DialogTitle>
          <DialogDescription className="pt-2 text-base">Share DisMembership with your friends. Bring your Discord crew together and make something spooktacular.</DialogDescription>
        </DialogHeader>
        <p className="text-xs text-muted-foreground">Ends October 30 at 23:59 UTC.</p>
        <input aria-label="DisMembership share link" readOnly value={SOLLY_SHARE_URL} onFocus={(event) => event.target.select()} className="w-full min-w-0 rounded-md border border-border bg-surface px-3 py-2 text-xs text-foreground" />
        <div className="flex flex-wrap gap-2">
          <Button onClick={share} className="flex-1 bg-fest text-fest-foreground hover:bg-fest/90"><Share2 /> Share DisMembership</Button>
          <Button variant="outline" onClick={copy}><Copy /> Copy link</Button>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Maybe later</Button>
          <Button variant="ghost" size="sm" onClick={dontShowAgain}>Don’t show again</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}