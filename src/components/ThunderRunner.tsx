import { useEffect, useRef, useState } from "react";
import { Flag, Play, RotateCcw, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

type Phase = "ready" | "running" | "over";
const WIDTH = 720;
const HEIGHT = 240;
// Each character is one pixel in the original Thunder sprite.
const THUNDER = [
  "       MMMM     ", "      MMMMM     ", "     MMMMM      ",
  "    MMMMM       ", "   MMMMMMMMMMM  ", "  MMMMMMMMMMMM  ",
  " MMMMMMMMMMMM   ", "MMMMXMMXMMMM    ", "MMMMXMMXMMM     ",
  " MMMMMMMMM      ", "   MDDMMM       ", "    MMMM        ",
  "   MMMM         ", "  MMMM          ", " MMM            ",
];

export function ThunderRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const actionRef = useRef<() => void>(() => {});
  const [phase, setPhase] = useState<Phase>("ready");
  const [flags, setFlags] = useState(0);
  const [best, setBest] = useState(0);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let disposed = false;
    let frame = 0;
    void import("matter-js").then(({ default: Matter }) => {
      if (disposed) return;
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context) return;
      const ctx: CanvasRenderingContext2D = context;
      const css = getComputedStyle(canvas);
      const color = (token: string) => css.getPropertyValue(token).trim();
      const palette = {
        background: color("--surface"), mint: color("--accent"),
        ink: color("--accent-foreground"), text: color("--foreground"),
        muted: color("--muted-foreground"), hazard: color("--destructive"),
        ground: color("--secondary"),
      };
      const { Engine, Bodies, Body, Composite, Query } = Matter;
      const engine = Engine.create({ gravity: { x: 0, y: 1.5 } });
      const player = Bodies.rectangle(90, 173, 40, 52, {
        inertia: Infinity, friction: 0, frictionAir: 0, restitution: 0,
      });
      const floor = Bodies.rectangle(WIDTH / 2, 217, WIDTH + 100, 34, { isStatic: true });
      Composite.add(engine.world, [player, floor]);
      let state: Phase = "ready";
      let collected = 0;
      let distance = 0;
      let record = 0;
      let spawn = 90;
      let ticks = 0;
      let entities: { body: Matter.Body; flag: boolean }[] = [];
      try { record = Number(localStorage.getItem("solly-thunder-flags")) || 0; } catch { /* Storage is optional. */ }
      setBest(record);

      function flag(x: number, y: number) {
        ctx.fillStyle = palette.text;
        ctx.fillRect(x, y, 3, 34);
        ctx.fillStyle = palette.mint;
        ctx.fillRect(x + 3, y, 33, 19);
        ctx.fillStyle = palette.ink;
        ctx.font = "bold 12px monospace";
        ctx.fillText("404", x + 6, y + 14);
      }
      function draw() {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = palette.background;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = palette.ground;
        // Pixel clouds and track move with the run, not on the idle screen.
        for (let i = 0; i < 4; i++) {
          const x = ((i * 210 + 100 - distance * 0.15) % 840 + 840) % 840 - 60;
          ctx.fillRect(x, 38 + i % 2 * 22, 56, 8);
          ctx.fillRect(x + 16, 30 + i % 2 * 22, 24, 8);
        }
        ctx.fillRect(0, 201, WIDTH, 3);
        for (let i = 0; i < 26; i++) {
          const x = ((i * 31 - distance) % 800 + 800) % 800;
          ctx.fillRect(x, 219 + i % 3 * 4, 8, 2);
        }
        for (const entity of entities) {
          const { x, y } = entity.body.position;
          if (entity.flag) flag(Math.round(x - 14), Math.round(y - 17));
          else {
            ctx.fillStyle = palette.hazard;
            ctx.fillRect(Math.round(x - 13), Math.round(y - 15), 26, 30);
            ctx.fillRect(Math.round(x - 8), Math.round(y - 21), 16, 6);
            ctx.fillStyle = palette.ink;
            ctx.fillRect(Math.round(x - 5), Math.round(y - 8), 4, 4);
            ctx.fillRect(Math.round(x + 3), Math.round(y - 8), 4, 4);
          }
        }
        const x = Math.round(player.position.x - 30);
        const y = Math.round(player.position.y - 30);
        THUNDER.forEach((row, ry) => [...row].forEach((pixel, rx) => {
          if (pixel === " ") return;
          ctx.fillStyle = pixel === "M" ? palette.mint : palette.ink;
          ctx.fillRect(x + rx * 4, y + ry * 4, 4, 4);
        }));
        // Chunky bent arms remain legible at the original pixel scale.
        ctx.fillStyle = palette.mint;
        ctx.fillRect(x - 12, y + 32, 20, 8);
        ctx.fillRect(x - 16, y + 32, 8, 20);
        ctx.fillRect(x - 16, y + 44, 16, 8);
        ctx.fillRect(x + 36, y + 32, 20, 8);
        ctx.fillRect(x + 52, y + 24, 8, 16);
        ctx.fillRect(x + 48, y + 20, 16, 8);
        if (state !== "running") flag(x + 54, y + 10);
        if (player.position.y > 172) {
          ctx.fillStyle = palette.mint;
          const stride = state === "running" && Math.floor(ticks / 7) % 2 ? 4 : 0;
          ctx.fillRect(x + 16 + stride, 196, 12, 4);
          ctx.fillRect(x + 36 - stride, 196, 12, 4);
        }
        ctx.fillStyle = palette.muted;
        ctx.font = "12px monospace";
        ctx.fillText(`RUN ${Math.floor(distance / 10).toString().padStart(5, "0")}`, WIDTH - 102, 24);
      }
      function finish() {
        state = "over";
        setPhase("over");
        if (collected > record) {
          record = collected;
          setBest(record);
          try { localStorage.setItem("solly-thunder-flags", String(record)); } catch { /* Storage is optional. */ }
        }
      }
      actionRef.current = () => {
        if (state !== "running") {
          entities.forEach(({ body }) => Composite.remove(engine.world, body));
          entities = [];
          collected = 0;
          distance = 0;
          spawn = 90;
          ticks = 0;
          Body.setPosition(player, { x: 90, y: 173 });
          Body.setVelocity(player, { x: 0, y: 0 });
          state = "running";
          setFlags(0);
          setPhase("running");
        } else if (player.position.y >= 173 && Math.abs(player.velocity.y) < 1) {
          Body.setVelocity(player, { x: 0, y: -8.5 });
        }
      };
      let last = performance.now();
      let accumulator = 0;
      function loop(now: number) {
        if (disposed) return;
        accumulator += document.hidden ? 0 : Math.min(now - last, 50);
        last = now;
        while (accumulator >= 1000 / 60) {
          accumulator -= 1000 / 60;
          if (state !== "running") continue;
          ticks++;
          const speed = Math.min(8, 4 + distance / 6000);
          distance += speed;
          Engine.update(engine, 1000 / 60);
          Body.setPosition(player, { x: 90, y: player.position.y });
          if (--spawn <= 0) {
            const obstacle = Bodies.rectangle(760, 185, 26, 36, { isStatic: true });
            const pickup = Bodies.rectangle(760, 115, 30, 34, { isStatic: true, isSensor: true });
            entities.push({ body: obstacle, flag: false }, { body: pickup, flag: true });
            // Pickups have no physical response; Matter supplies their overlap checks.
            spawn = Math.round(85 + Math.random() * 35);
          }
          const remaining: typeof entities = [];
          for (const entity of entities) {
            Body.setPosition(entity.body, { x: entity.body.position.x - speed, y: entity.body.position.y });
            if (Query.collides(player, [entity.body]).length > 0) {
              if (entity.flag) { collected++; setFlags(collected); continue; }
              finish();
            }
            if (entity.body.position.x > -40) remaining.push(entity);
          }
          entities = remaining;
        }
        draw();
        frame = requestAnimationFrame(loop);
      }
      draw();
      setAvailable(true);
      frame = requestAnimationFrame(loop);
    });
    return () => { disposed = true; cancelAnimationFrame(frame); actionRef.current = () => {}; };
  }, []);

  return (
    <section className="mt-7 w-full text-left" aria-label="Thunder flag runner" onKeyDown={(event) => {
      if ((event.code === "Space" || event.code === "ArrowUp") && !event.repeat) {
        event.preventDefault();
        actionRef.current();
      }
    }}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
        <span className="font-bold text-accent">THUNDER / FLAG RUN</span>
        <span className="flex items-center gap-2"><Flag className="size-3" aria-hidden="true" />{flags} <span className="ml-2">BEST {best}</span></span>
      </div>
      <div className="relative overflow-hidden rounded-md border border-border bg-surface">
        <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} tabIndex={0}
          className="block aspect-[3/1] w-full touch-manipulation focus-visible:outline-2 focus-visible:outline-accent"
          aria-label="Thunder runner. Space, up arrow, or tap to jump and collect 404 flags."
          onPointerDown={(event) => { event.currentTarget.focus(); actionRef.current(); }} />
        {phase !== "running" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center pl-16 sm:pl-24">
            <div className="bg-surface/95 px-4 py-2 text-center font-mono">
              <p className="text-sm font-bold text-foreground">{phase === "over" ? "RUN OVER" : "READY, THUNDER?"}</p>
              {phase === "over" && <p className="mt-1 text-xs text-accent">{flags} FLAGS COLLECTED</p>}
            </div>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-muted-foreground" role="status">{phase === "running" ? "GO GET THOSE FLAGS!" : phase === "over" ? "ONE MORE RUN?" : "404 FLAGS AHEAD"}</span>
        <Button disabled={!available} variant="outline" onClick={() => actionRef.current()} aria-label={phase === "running" ? "Jump" : phase === "over" ? "Play again" : "Play"}>
          {phase === "running" ? <ArrowUp /> : phase === "over" ? <RotateCcw /> : <Play />}
          {phase === "running" ? "Jump" : phase === "over" ? "Play again" : "Play"}
        </Button>
      </div>
    </section>
  );
}