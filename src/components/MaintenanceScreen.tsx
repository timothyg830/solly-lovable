import thunderVacation from "@/assets/thunder-vacation.webp";
import { MAINTENANCE_BACK_ON, MaintenanceBanner } from "@/components/MaintenanceBanner";

export function MaintenanceScreen() {
  return (
    <main className="fixed inset-0 z-[100] overflow-y-auto bg-[#0b1530] text-white">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/30 blur-3xl" />
      <div className="relative mx-auto flex min-h-full max-w-xl flex-col items-center justify-center px-6 pt-12 pb-16 text-center">
        <span className="rounded-full border border-blue-400/40 bg-blue-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-blue-200">
          Maintenance mode
        </span>
        <div className="mt-6 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-blue-900/50">
          <img src={thunderVacation} alt="Thunder, DisMembership's mascot, relaxing on a beach chair" width={640} height={640} className="h-44 w-44 sm:h-80 sm:w-80" />
        </div>
        <h1 className="mt-8 text-3xl font-bold sm:text-4xl">Thunder is on a little vacation ⚡🌴</h1>
        <p className="mt-4 text-base text-blue-100/80">
          DisMembership is in maintenance mode because we made a redesign color mistake. We're fixing the
          palette and tidying the new look. Your memberships, members and payouts are safe — nothing
          is lost.
        </p>
        <p className="mt-4 text-lg font-semibold text-blue-300">
          We're back {MAINTENANCE_BACK_ON}. See you soon!
        </p>
        <MaintenanceBanner variant="inline" />
      </div>
    </main>
  );
}

export function isPreviewHost(hostname: string) {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h === "127.0.0.1") return true;
  if (h.endsWith(".lovableproject.com") || h.endsWith(".lovableproject-dev.com")) return true;
  if (/-dev\.lovable\.app$/.test(h) && h.startsWith("project--")) return true;
  const first = h.split(".")[0] ?? "";
  const suffixOk = /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(h);
  if (!suffixOk) return false;
  if (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first)) return true;
  if (/^live--[0-9a-f-]{36}(?:-thr_[a-z0-9]+)?$/.test(first) && h.split(".").length === 4) return true;
  return false;
}
