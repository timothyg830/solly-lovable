import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Wallet, Loader2, Check, AlertTriangle, ExternalLink, Link2 } from "lucide-react";
import {
  createPayoutOnboardingLink,
  getStripeAccountSummary,
  linkStripeAccountById,
  type StripeAccountSummary,
} from "@/lib/stripe-checkout.functions";

type Membership = { id: string; name: string };

export function PayoutsView({ memberships }: { memberships: Membership[] }) {
  const [selected, setSelected] = useState<string>(memberships[0]?.id ?? "");
  const summaryFn = useServerFn(getStripeAccountSummary);
  const onboardFn = useServerFn(createPayoutOnboardingLink);
  const linkFn = useServerFn(linkStripeAccountById);

  const [summary, setSummary] = useState<StripeAccountSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [acctInput, setAcctInput] = useState("");

  useEffect(() => {
    if (!selected && memberships[0]) setSelected(memberships[0].id);
  }, [memberships, selected]);

  const load = useCallback(async () => {
    if (!selected) return;
    setLoading(true);
    try {
      setSummary(await summaryFn({ data: { membershipId: selected } }));
    } catch {
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, [selected, summaryFn]);

  useEffect(() => {
    void load();
  }, [load]);

  const onConnect = async () => {
    setBusy(true);
    try {
      const res = await onboardFn({ data: { membershipId: selected } });
      if (res.url) window.open(res.url, "_blank", "noopener,noreferrer");
      toast.success("Finish the Stripe steps in the new tab, then come back and refresh.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not start payout setup.");
    } finally {
      setBusy(false);
    }
  };

  const onLink = async () => {
    setBusy(true);
    try {
      const res = await linkFn({ data: { membershipId: selected, accountId: acctInput } });
      setSummary(res);
      setAcctInput("");
      toast.success("Stripe account connected — payments will land there.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not connect that account.");
    } finally {
      setBusy(false);
    }
  };

  if (memberships.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
        Create a membership first, then set up payouts for it here.
      </p>
    );
  }

  const ready = summary?.chargesEnabled && summary?.payoutsEnabled;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Payouts</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Connect your own Stripe account so members&apos; card payments land straight in your bank account. DisMembership
          never holds your money.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface/70 p-5">
        <label htmlFor="mem" className="text-xs font-semibold text-muted-foreground">
          Membership
        </label>
        <select
          id="mem"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background p-2.5 text-sm"
        >
          {memberships.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <div className="mt-5 rounded-xl border border-border/70 p-4">
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Checking your Stripe account…
            </div>
          ) : summary?.connected ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 font-semibold">
                {ready ? (
                  <><Check className="h-4 w-4 text-primary" /> Ready to take payments</>
                ) : (
                  <><AlertTriangle className="h-4 w-4 text-destructive" /> Stripe still needs a few details</>
                )}
              </div>
              <dl className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                <div><dt className="font-semibold text-foreground">Account</dt><dd>{summary.accountId}</dd></div>
                <div><dt className="font-semibold text-foreground">Business</dt><dd>{summary.businessName ?? "—"}</dd></div>
                <div><dt className="font-semibold text-foreground">Email</dt><dd>{summary.email ?? "—"}</dd></div>
                <div><dt className="font-semibold text-foreground">Country / currency</dt><dd>{summary.country ?? "—"} · {summary.currency ?? "—"}</dd></div>
                <div><dt className="font-semibold text-foreground">Card payments</dt><dd>{summary.chargesEnabled ? "Enabled" : "Not yet"}</dd></div>
                <div><dt className="font-semibold text-foreground">Payouts</dt><dd>{summary.payoutsEnabled ? "Enabled" : "Not yet"}</dd></div>
              </dl>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No Stripe account connected yet — paid tiers will not charge until you connect one.
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={onConnect}
              disabled={busy}
              className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wallet className="h-3.5 w-3.5" />}
              {summary?.connected ? "Continue Stripe setup" : "Connect Stripe & get paid"}
            </button>
            <button
              onClick={() => void load()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold"
            >
              Refresh status
            </button>
            <a
              href="https://dashboard.stripe.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Stripe dashboard
            </a>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-border/70 p-4">
          <div className="text-sm font-semibold">Already have a Stripe account?</div>
          <p className="mt-1 text-xs text-muted-foreground">Paste its account ID and we&apos;ll verify it with Stripe.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              value={acctInput}
              onChange={(e) => setAcctInput(e.target.value)}
              placeholder="acct_1234567890"
              className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2.5 text-sm"
            />
            <button
              onClick={onLink}
              disabled={busy || !acctInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold disabled:opacity-50"
            >
              <Link2 className="h-3.5 w-3.5" /> Connect it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
