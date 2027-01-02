import { createFileRoute } from "@tanstack/react-router";
import { Download, ArrowDownRight } from "lucide-react";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import appIcon from "@/assets/solly-app-icon.png";
import wordmark from "@/assets/solly-wordmark.jpg";
import mintIcon from "@/assets/solly-mint-icon.jpg";
import monochrome from "@/assets/solly-monochrome.jpg";
import cover from "@/assets/solly-community-cover.jpg";
import kit from "@/assets/solly-brand-kit.zip.asset.json";

const designs = [
  { name: "Desktop logo", label: "The original", src: appIcon, filename: "solly-app-icon.png", details: "PNG · 1024 × 1024", square: true },
  { name: "Original Solly wordmark", label: "Former name", src: wordmark, filename: "solly-wordmark.jpg", details: "JPG · 1536 × 768", square: false },
  { name: "Mint edition", label: "Fresh color", src: mintIcon, filename: "solly-mint-icon.jpg", details: "JPG · 1024 × 1024", square: true },
  { name: "Monochrome mark", label: "One color", src: monochrome, filename: "solly-monochrome.jpg", details: "JPG · 1024 × 1024", square: true },
  { name: "Community cover", label: "Made to share", src: cover, filename: "solly-community-cover.jpg", details: "JPG · 1536 × 768", square: false },
];

export const Route = createFileRoute("/brand-kit")({
  head: () => ({ meta: [
    { title: "DisMembership Brand Kit — Logos & Community Designs" },
    { name: "description", content: "Download the DisMembership desktop logo, signature wordmark, mint icon, monochrome mark and community cover in one brand kit." },
    { property: "og:title", content: "DisMembership Brand Kit — Logos & Community Designs" },
    { property: "og:description", content: "Five matching DisMembership brand assets, ready to download individually or together." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: BrandKitPage,
});

function BrandKitPage() {
  return <div className="min-h-screen">
    <Nav />
    <main className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
      <header className="flex flex-wrap items-end justify-between gap-8 border-b border-border pb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">The DisMembership collection / 01</p>
          <h1 className="mt-4 text-4xl font-bold sm:text-5xl">DisMembership Brand kit</h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">Our signature spark. Five ways to make it yours.</p>
        </div>
        <Button size="lg" asChild><a href={kit.url} download="DisMembership-Brand-Kit.zip"><Download /> Download all 5 designs</a></Button>
      </header>
      <div className="flex items-center justify-between py-6 text-sm text-muted-foreground">
        <span>Logos &amp; community designs</span><span className="flex items-center gap-2">05 assets <ArrowDownRight className="h-4 w-4" /></span>
      </div>
      <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {designs.map((design, index) => <article key={design.name} className={index === 4 ? "sm:col-span-2" : ""}>
          <div className="flex aspect-[3/2] items-center justify-center overflow-hidden rounded-lg border border-border bg-surface sm:aspect-[4/3]">
            <img src={design.src} alt={design.name === "Desktop logo" ? "Original blue DisMembership desktop icon with white lightning bolt, orbit and spark" : `DisMembership ${design.name.toLowerCase()} design`} width={design.square ? 1024 : 1536} height={design.square ? 1024 : 768} className={design.square ? "h-full w-full object-contain" : "h-full w-full object-contain"} loading={index === 0 ? "eager" : "lazy"} />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-accent">0{index + 1} / {design.label}</p>
              <h2 className="mt-1 text-lg font-semibold">{design.name}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{design.details}</p>
            </div>
            <Button variant="outline" size="icon" asChild><a href={design.src} download={design.filename} aria-label={`Download ${design.name}`} title={`Download ${design.name}`}><Download /></a></Button>
          </div>
        </article>)}
      </div>
    </main>
    <SiteFooter />
  </div>;
}