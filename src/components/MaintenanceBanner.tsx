import { useState } from "react";
import { X } from "lucide-react";
import thunderVacation from "@/assets/thunder-vacation.webp";

export const MAINTENANCE_BACK_ON = "Friday, December 11, 2026";

function BannerCard({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="pointer-events-auto w-full animate-fade-up rounded-2xl border border-primary/35 bg-card/95 p-4 shadow-[var(--shadow-elegant)] backdrop-blur-sm sm:p-5">
      <div className="flex items-start gap-3">
        <img
          src={thunderVacation}
          alt="Thunder, DisMembership's mascot, on a break"
          width={48}
          height={48}
          className="h-12 w-12 shrink-0 rounded-xl bg-background object-cover"
        />
        <div className="min-w-0 flex-1">
          <span className="inline-flex rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary-foreground">
            Maintenance mode
          </span>
          <p className="mt-2 text-sm font-bold leading-snug text-card-foreground">
            DisMembership is in maintenance mode — we made a redesign color mistake.
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            We're putting the right blues back and tidying the new look. Your memberships,
            members and payouts are untouched.
          </p>
          <p className="mt-2 text-xs font-semibold text-primary-glow">
            We're back {MAINTENANCE_BACK_ON}.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss maintenance notice"
          className="-mr-1 -mt-1 shrink-0 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/**
 * fixed  — floating popup anchored to the bottom of the viewport (used over the app).
 * inline — sits in the page's own flow (used inside the maintenance screen) so it
 *          can never cover the screen's copy.
 */
export function MaintenanceBanner({ variant = "fixed" }: { variant?: "fixed" | "inline" }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  if (variant === "inline") {
    return (
      <div role="status" aria-live="polite" className="mt-6 w-full max-w-md">
        <BannerCard onDismiss={() => setDismissed(true)} />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[120] flex justify-center px-4 pb-24 sm:pb-6"
    >
      <div className="w-full max-w-md">
        <BannerCard onDismiss={() => setDismissed(true)} />
      </div>
    </div>
  );
}
