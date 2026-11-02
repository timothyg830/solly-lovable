import { createFileRoute } from "@tanstack/react-router";
import { Download, Monitor, ArrowUpRight } from "lucide-react";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { SollyLogo } from "@/components/SollyLogo";
import { Button } from "@/components/ui/button";
import desktopAsset from "@/assets/solly-desktop.zip.asset.json";

export const Route = createFileRoute("/desktop")({
  head: () => ({ meta: [
    { title: "Solly Desktop — Download for Apple Silicon Mac" },
    { name: "description", content: "Download Solly Desktop for Apple Silicon Macs running macOS 14 or newer. Version 1.0.0, online access required." },
    { property: "og:title", content: "Solly Desktop — Download for Apple Silicon Mac" },
    { property: "og:description", content: "Your Solly community in a desktop app for macOS 14+ and Apple Silicon." },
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
        <Monitor className="mb-6 h-10 w-10 text-accent" />
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Made for your Mac</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Solly Desktop</h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">Your Discord memberships, community and creator workspace in one app.</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button size="lg" asChild><a href={desktopAsset.url} download="Solly-macOS14-Apple-Silicon.zip"><Download /> Download for Mac</a></Button>
          <span className="text-xs text-muted-foreground">v1.0.0 · 120.5 MB · ZIP</span>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Apple Silicon (M1 or newer) · macOS 14 Sonoma or newer · Internet required</p>
      </header>
      <div className="grid gap-10 py-12 sm:grid-cols-2">
        <section><h2 className="text-xl font-semibold">Install Solly</h2>
          <ol className="mt-5 space-y-4 text-sm text-muted-foreground">
            <li>1. Download and unzip the file.</li>
            <li>2. Drag Solly.app into Applications.</li>
            <li>3. Open Solly and sign in with your email and password.</li>
          </ol>
        </section>
        <section><h2 className="text-xl font-semibold">Before you download</h2>
          <p className="mt-5 text-sm text-muted-foreground">This release is unsigned and not notarized by Apple. macOS may block it. If you trust this download, use System Settings → Privacy &amp; Security to approve this app only. Don’t disable Mac security globally.</p>
          <p className="mt-4 text-sm text-muted-foreground">The package contains the full Apple Silicon app and desktop runtime, not just source files. Launch and sign-in on a physical Mac remain untested.</p>
        </section>
      </div>
      <section className="border-t border-border py-10">
        <h2 className="text-xl font-semibold">Compatibility notes</h2>
        <p className="mt-4 max-w-3xl text-sm text-muted-foreground">Solly Desktop opens the live Solly service. External links open in your default browser. Google sign-in, Discord authorization and payment handoffs still need testing on macOS 14; use the website if a handoff doesn’t return to the app. Intel Macs and offline use aren’t supported by this download.</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><SollyLogo beta={false} /><Button variant="outline" asChild><a href="https://solly-grow-your-community.lovable.app" target="_blank" rel="noopener noreferrer">Open Solly on the web <ArrowUpRight /></a></Button></div>
      </section>
    </main>
    <SiteFooter />
  </div>;
}