import { createFileRoute } from "@tanstack/react-router";
import { Download, ArrowUpRight } from "lucide-react";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { SollyLogo } from "@/components/SollyLogo";
import { Button } from "@/components/ui/button";
import desktopAsset from "@/assets/solly-desktop-v2.zip.asset.json";
import desktopPreview from "@/assets/solly-desktop-preview.png.asset.json";
import appIcon from "@/assets/solly-app-icon.png";

export const Route = createFileRoute("/desktop")({
  head: () => ({ meta: [
    { title: "DisMembership Desktop — Download for Apple Silicon Mac" },
    { name: "description", content: "Download DisMembership Desktop for Apple Silicon Macs running macOS 14 or newer. Version 1.0.0, online access required." },
    { property: "og:title", content: "DisMembership Desktop — Download for Apple Silicon Mac" },
    { property: "og:description", content: "Your DisMembership community in a desktop app for macOS 14+ and Apple Silicon." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DesktopPage,
});

function DesktopPage() {
  return <div className="min-h-screen">
    <Nav />
    <main className="mx-auto max-w-5xl px-6 py-16">
      <header className="border-b border-border pb-12">
        <img src={appIcon} alt="DisMembership app icon — lightning bolt with an orbiting spark" width={1024} height={1024} className="mb-6 h-24 w-24" />
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Made for your Mac</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">DisMembership Desktop</h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">Your Discord memberships, community and creator workspace in one app.</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button size="lg" asChild><a href={desktopAsset.url} download="DisMembership-macOS14-Apple-Silicon-v2.zip"><Download /> Download for Mac</a></Button>
          <span className="text-xs text-muted-foreground">v1.0.0 · {(desktopAsset.size / 1_000_000).toFixed(1)} MB · ZIP</span>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Apple Silicon (M1 or newer) · macOS 14 Sonoma or newer · Internet required</p>
      </header>
      <section aria-labelledby="desktop-preview-title" className="border-b border-border py-10">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="desktop-preview-title" className="text-xl font-semibold">A look inside DisMembership</h2>
          <span className="text-sm text-muted-foreground">Discover communities</span>
        </div>
        <img src={desktopPreview.url} alt="DisMembership’s live Discover page displayed inside a Mac-style window" width={1408} height={1024} loading="lazy" className="h-auto w-full rounded-lg" />
        <p className="mt-3 text-xs text-muted-foreground">Captured from the live DisMembership website and framed for preview. The Mac app opens the same service.</p>
      </section>
      <div className="grid gap-10 py-12 sm:grid-cols-2">
        <section><h2 className="text-xl font-semibold">Install DisMembership</h2>
          <ol className="mt-5 space-y-4 text-sm text-muted-foreground">
            <li>1. Download and unzip the file.</li>
            <li>2. Drag Solly.app into Applications (the Mac app keeps its original file name for now).</li>
            <li>3. Open the app and sign in with your email and password.</li>
          </ol>
        </section>
        <section><h2 className="text-xl font-semibold">Before you download</h2>
          <p className="mt-5 text-sm text-muted-foreground">This release is unsigned and not notarized by Apple. macOS may block it. If you trust this download, use System Settings → Privacy &amp; Security to approve this app only. Don’t disable Mac security globally.</p>
          <p className="mt-4 text-sm text-muted-foreground">The package contains the full Apple Silicon app and desktop runtime, not just source files. Launch and sign-in on a physical Mac remain untested.</p>
        </section>
      </div>
      <section className="border-t border-border py-10">
        <h2 className="text-xl font-semibold">Compatibility notes</h2>
        <p className="mt-4 max-w-3xl text-sm text-muted-foreground">DisMembership Desktop opens the live DisMembership service. External links open in your default browser. Google sign-in, Discord authorization and payment handoffs still need testing on macOS 14; use the website if a handoff doesn’t return to the app. Intel Macs and offline use aren’t supported by this download.</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><SollyLogo /><Button variant="outline" asChild><a href="https://solly-grow-your-community.lovable.app" target="_blank" rel="noopener noreferrer">Open DisMembership on the web <ArrowUpRight /></a></Button></div>
      </section>
    </main>
    <SiteFooter />
  </div>;
}