import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { ThunderAssistant } from "@/components/ThunderAssistant";
import { MaintenanceScreen, isPreviewHost } from "@/components/MaintenanceScreen";
import { MaintenanceBanner } from "@/components/MaintenanceBanner";
import { RebrandAnnouncement } from "@/components/RebrandAnnouncement";

// Maintenance mode: published site shows the vacation screen; editor previews stay usable.
const MAINTENANCE_MODE = false;
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThunderRunner } from "@/components/ThunderRunner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-2xl text-center">
        <p className="mb-3 font-mono text-sm font-bold text-accent">404 — PAGE NOT FOUND</p>
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl">whoops!<span className="mt-3 block text-2xl font-bold sm:text-3xl">This page wandered off.</span></h1>
        <p className="mx-auto mt-4 max-w-sm text-lg leading-relaxed text-muted-foreground">
          You find a page that dosent exist, try again!
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          The link may be outdated, the address might have a typo, or the page may have moved. Your next community adventure is still out there.
        </p>
        <ThunderRunner />
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Link to="/"><Home />Back to DisMembership</Link>
          </Button>
          <Button variant="outline" size="lg" onClick={() => {
            if (window.history.length > 1) window.history.back();
            else window.location.assign("/");
          }}>
            <ArrowLeft />Go back
          </Button>
        </div>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">Try refreshing or head back home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold"
          >Try again</button>
          <a href="/" className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">Home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "DisMembership — Memberships for Discord servers" },
      { name: "description", content: "Launch a paid membership for your Discord community. Create tiers, add perks, and share one link. DisMembership turns your server into a recurring business." },
      { name: "author", content: "DisMembership" },
      { property: "og:title", content: "DisMembership — Memberships for Discord servers" },
      { property: "og:description", content: "Launch a paid membership for your Discord community. Create tiers, add perks, and share one link. DisMembership turns your server into a recurring business." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "DisMembership — Memberships for Discord servers" },
      { name: "twitter:description", content: "Launch a paid membership for your Discord community. Create tiers, add perks, and share one link. DisMembership turns your server into a recurring business." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const [preview, setPreview] = useState(false);
  useEffect(() => setPreview(isPreviewHost(window.location.hostname)), []);
  if (MAINTENANCE_MODE && !preview) return <MaintenanceScreen />;
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <RebrandAnnouncement />
      <ThunderAssistant />
      <Toaster theme="dark" position="top-center" richColors />
      {MAINTENANCE_MODE && <MaintenanceBanner />}
    </QueryClientProvider>
  );
}
