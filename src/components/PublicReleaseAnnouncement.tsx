import { useEffect, useRef, useState } from "react";
import { PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const DISMISS_KEY = "solly-public-release-dismissed";

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  spin: number;
  shape: "rect" | "circle";
};

const COLORS = ["#22c55e", "#a3e635", "#facc15", "#38bdf8", "#f472b6", "#fb923c", "#ffffff"];

function burstConfetti(canvas: HTMLCanvasElement, originY = 0.35) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  const pieces: Piece[] = [];
  for (let i = 0; i < 220; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    pieces.push({
      x: width / 2 + (Math.random() - 0.5) * width * 0.4,
      y: height * originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 5,
      size: 4 + Math.random() * 7,
      color: COLORS[i % COLORS.length],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      shape: Math.random() > 0.4 ? "rect" : "circle",
    });
  }

  let raf = 0;
  let frame = 0;
  const tick = () => {
    frame += 1;
    ctx.clearRect(0, 0, width, height);
    let alive = false;
    for (const p of pieces) {
      p.vy += 0.18;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;
      if (p.y < height + 20) alive = true;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - frame / 220);
      if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (alive && frame < 240) raf = requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, width, height);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

export function PublicReleaseAnnouncement({ enabled = true }: { enabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const screenRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let hidden = false;
    try {
      hidden = localStorage.getItem(DISMISS_KEY) === "true";
    } catch {
      /* Storage may be unavailable. */
    }
    if (enabled && !hidden) setOpen(true);
  }, [enabled]);

  useEffect(() => {
    if (!open) return;
    const stops: Array<() => void> = [];
    if (canvasRef.current) stops.push(burstConfetti(canvasRef.current));
    if (screenRef.current) stops.push(burstConfetti(screenRef.current, 0.2));
    const timers = [700, 1500, 2400].map((delay, i) =>
      window.setTimeout(() => {
        if (canvasRef.current) stops.push(burstConfetti(canvasRef.current));
        if (screenRef.current) stops.push(burstConfetti(screenRef.current, i % 2 === 0 ? 0.15 : 0.35));
      }, delay),
    );
    return () => {
      stops.forEach((stop) => stop());
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [open]);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "true");
    } catch {
      /* Keep the dismissal for this visit. */
    }
    setOpen(false);
  };

  return (
    <>
      {open && (
        <canvas
          ref={screenRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[100] h-full w-full"
        />
      )}
      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : dismiss())}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-lg p-6 sm:p-8">
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className="relative">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl btn-primary">
            <PartyPopper className="h-6 w-6 text-primary-foreground" />
          </div>
          <DialogHeader className="mt-4 text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Big news</p>
            <DialogTitle className="text-3xl tracking-normal">DisMembership is fully launched! 🎊</DialogTitle>
            <DialogDescription className="pt-2 text-base">
              We’re out of beta — DisMembership is now a public release. Everything you’ve been using is here to stay, and we’re
              shipping improvements every week. Thanks for building with us this early.
            </DialogDescription>
          </DialogHeader>
          <Button onClick={dismiss} className="btn-primary mt-6 w-full rounded-xl py-2.5 text-sm font-semibold">
            Let’s go 🎉
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}
