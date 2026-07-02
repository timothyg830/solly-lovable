import { useState } from "react";
import { X, CreditCard, Check, Lock, ChevronRight, ArrowLeft } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  onComplete: () => Promise<void> | void;
  tierName: string;
  membershipName: string;
  priceCents: number;
};

type Details = { fullName: string; email: string; country: string };
type Card = { number: string; expiry: string; cvc: string; name: string };

const luhn = (num: string) => {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13) return false;
  let sum = 0, alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n; alt = !alt;
  }
  return sum % 10 === 0;
};

const formatCard = (v: string) => v.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length < 3 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
};

export function CheckoutModal({ open, onClose, onComplete, tierName, membershipName, priceCents }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [processing, setProcessing] = useState(false);
  const [details, setDetails] = useState<Details>({ fullName: "", email: "", country: "" });
  const [card, setCard] = useState<Card>({ number: "", expiry: "", cvc: "", name: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!open) return null;
  const price = `$${(priceCents / 100).toFixed(2)}`;

  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (details.fullName.trim().length < 2) e.fullName = "Enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) e.email = "Enter a valid email";
    if (details.country.trim().length < 2) e.country = "Enter your country";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (!luhn(card.number)) e.number = "Invalid card number";
    const [mm, yy] = card.expiry.split("/");
    const m = parseInt(mm ?? "", 10), y = parseInt(yy ?? "", 10);
    if (!m || m < 1 || m > 12 || !y) e.expiry = "Invalid expiry";
    if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = "Invalid CVC";
    if (card.name.trim().length < 2) e.name = "Enter cardholder name";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const pay = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1400));
    await onComplete();
    setProcessing(false);
    reset();
  };

  const reset = () => {
    setStep(1); setDetails({ fullName: "", email: "", country: "" });
    setCard({ number: "", expiry: "", cvc: "", name: "" }); setErrors({});
  };

  const close = () => { reset(); onClose(); };
  const last4 = card.number.replace(/\D/g, "").slice(-4);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="card-surface relative w-full max-w-md overflow-hidden rounded-2xl shadow-[var(--shadow-glow)]">
        <button onClick={close} className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="border-b border-border p-6 pb-4">
          <div className="text-xs text-muted-foreground">Joining</div>
          <div className="text-lg font-semibold">{membershipName} · {tierName}</div>
          <div className="mt-2 text-2xl font-bold">{price}<span className="text-sm font-normal text-muted-foreground">/mo</span></div>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-2 border-b border-border px-6 py-3 text-xs">
          {(["Details", "Payment", "Review"] as const).map((label, i) => {
            const n = (i + 1) as 1 | 2 | 3;
            const active = step === n;
            const done = step > n;
            return (
              <div key={label} className="flex items-center gap-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                  done ? "bg-accent text-accent-foreground" : active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  {done ? <Check className="h-3 w-3" /> : n}
                </div>
                <span className={active ? "font-semibold text-foreground" : "text-muted-foreground"}>{label}</span>
                {i < 2 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
              </div>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6">
          {step === 1 && (
            <div className="space-y-3">
              <Field label="Full name" value={details.fullName} onChange={(v) => setDetails({ ...details, fullName: v })} error={errors.fullName} />
              <Field label="Email" type="email" value={details.email} onChange={(v) => setDetails({ ...details, email: v })} error={errors.email} />
              <Field label="Country" value={details.country} onChange={(v) => setDetails({ ...details, country: v })} error={errors.country} placeholder="United States" />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <Field label="Card number" value={card.number} onChange={(v) => setCard({ ...card, number: formatCard(v) })} error={errors.number} placeholder="4242 4242 4242 4242" icon={<CreditCard className="h-4 w-4" />} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Expiry" value={card.expiry} onChange={(v) => setCard({ ...card, expiry: formatExpiry(v) })} error={errors.expiry} placeholder="MM/YY" />
                <Field label="CVC" value={card.cvc} onChange={(v) => setCard({ ...card, cvc: v.replace(/\D/g, "").slice(0, 4) })} error={errors.cvc} placeholder="123" />
              </div>
              <Field label="Cardholder name" value={card.name} onChange={(v) => setCard({ ...card, name: v })} error={errors.name} />
              <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
                <Lock className="h-3 w-3" /> Demo checkout — no real charge. Any Luhn-valid number works (e.g. 4242 4242 4242 4242).
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <Row label="Name" value={details.fullName} />
              <Row label="Email" value={details.email} />
              <Row label="Country" value={details.country} />
              <div className="h-px bg-border" />
              <Row label="Card" value={`•••• •••• •••• ${last4}`} />
              <Row label="Expires" value={card.expiry} />
              <div className="h-px bg-border" />
              <Row label="Plan" value={`${tierName} — ${price}/mo`} bold />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-border p-4">
          {step > 1 ? (
            <button onClick={() => setStep((step - 1) as 1 | 2)} disabled={processing}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50">
              <ArrowLeft className="h-3 w-3" /> Back
            </button>
          ) : <span />}
          {step < 3 ? (
            <button onClick={next} className="btn-primary rounded-lg px-5 py-2 text-sm font-semibold">
              Continue
            </button>
          ) : (
            <button onClick={pay} disabled={processing} className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-70">
              {processing ? "Processing…" : <><Lock className="h-3 w-3" /> Pay {price}</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, error, type = "text", placeholder, icon }: {
  label: string; value: string; onChange: (v: string) => void; error?: string;
  type?: string; placeholder?: string; icon?: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">{label}</label>
      <div className="relative">
        {icon && <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</div>}
        <input
          type={type} value={value} placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-lg border bg-surface/60 px-3 py-2.5 text-sm outline-none transition focus:border-primary ${
            icon ? "pl-9" : ""
          } ${error ? "border-destructive" : "border-border"}`}
        />
      </div>
      {error && <div className="mt-1 text-xs text-destructive">{error}</div>}
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={bold ? "font-semibold" : ""}>{value}</span>
    </div>
  );
}
