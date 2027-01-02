import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { SollyLogo } from "@/components/SollyLogo";
import { Check, ArrowRight, Shuffle } from "lucide-react";

export const Route = createFileRoute("/onboarding")({
  component: Onboarding,
  head: () => ({
    meta: [
      { title: "Set up your DisMembership profile" },
      { name: "description", content: "Pick an avatar, choose your creator name and finish setting up your DisMembership account before launching a membership." },
      { property: "og:title", content: "Set up your DisMembership profile" },
      { property: "og:description", content: "Pick an avatar and creator name to finish setting up DisMembership." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

const AVATAR_STYLES = ["bottts", "fun-emoji", "adventurer", "identicon", "shapes", "thumbs"] as const;

function avatarUrl(style: string, seed: string) {
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}`;
}

const inputClass =
  "mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary";

function Onboarding() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [fetching, setFetching] = useState(true);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [seed, setSeed] = useState("solly");
  const [style, setStyle] = useState<string>(AVATAR_STYLES[0]);
  const [customUrl, setCustomUrl] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/auth" }); return; }
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("username, display_name, bio, avatar_url, onboarded_at")
        .eq("id", user.id)
        .maybeSingle();
      if (data?.onboarded_at) { navigate({ to: "/dashboard" }); return; }
      const fallback = user.email?.split("@")[0] ?? "creator";
      setUsername(data?.username ?? fallback);
      setDisplayName(data?.display_name ?? data?.username ?? fallback);
      setBio(data?.bio ?? "");
      setSeed(data?.username ?? fallback);
      if (data?.avatar_url && !data.avatar_url.includes("dicebear")) setCustomUrl(data.avatar_url);
      setFetching(false);
    })();
  }, [user, loading, navigate]);

  const chosenAvatar = customUrl.trim() || avatarUrl(style, seed || "solly");

  const finish = async () => {
    if (!user) return;
    if (!username.trim()) { toast.error("Pick a username"); return; }
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      username: username.trim(),
      display_name: displayName.trim() || username.trim(),
      bio: bio.trim() || null,
      avatar_url: chosenAvatar,
      onboarded_at: new Date().toISOString(),
    });
    setBusy(false);
    if (error) {
      toast.error(error.message.includes("duplicate") ? "That username is taken" : error.message);
      return;
    }
    toast.success("You're all set — welcome to DisMembership!");
    navigate({ to: "/dashboard" });
  };

  if (loading || fetching) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  }

  const steps = ["Avatar", "Your name", "Ready"];

  return (
    <div className="flex min-h-screen flex-col">
      <div className="mx-auto w-full max-w-6xl px-6 py-6">
        <Link to="/"><SollyLogo /></Link>
      </div>

      <main className="flex flex-1 items-start justify-center px-6 pb-20">
        <div className="w-full max-w-lg animate-fade-up">
          <ol className="mb-6 flex items-center gap-2 text-xs">
            {steps.map((label, i) => {
              const n = i + 1;
              const done = step > n;
              return (
                <li key={label} className="flex flex-1 items-center gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold ${
                      step === n ? "border-primary bg-primary/15 text-primary" : done ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                    }`}
                  >
                    {done ? <Check className="h-3 w-3" /> : n}
                  </span>
                  <span className={step === n ? "font-medium" : "text-muted-foreground"}>{label}</span>
                  {n < steps.length && <span className="h-px flex-1 bg-border" />}
                </li>
              );
            })}
          </ol>

          <div className="card-surface rounded-3xl p-8 shadow-[var(--shadow-elegant)]">
            {step === 1 && (
              <div>
                <h1 className="text-2xl font-bold">Pick your avatar</h1>
                <p className="mt-1 text-sm text-muted-foreground">This shows on your membership pages and in the directory.</p>

                <div className="mt-6 flex items-center gap-4">
                  <img src={chosenAvatar} alt="Your avatar" className="h-20 w-20 rounded-2xl border border-border bg-surface object-cover" />
                  <button
                    type="button"
                    onClick={() => setSeed(Math.random().toString(36).slice(2, 9))}
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-muted"
                  >
                    <Shuffle className="h-3.5 w-3.5" /> Shuffle
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {AVATAR_STYLES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => { setStyle(s); setCustomUrl(""); }}
                      className={`rounded-xl border p-1.5 transition hover:bg-muted ${style === s && !customUrl ? "border-primary bg-primary/10" : "border-border"}`}
                      title={s}
                    >
                      <img src={avatarUrl(s, seed || "solly")} alt={`${s} avatar style`} className="h-10 w-full object-contain" />
                    </button>
                  ))}
                </div>

                <div className="mt-5">
                  <label className="text-xs font-medium text-muted-foreground">Or paste an image URL</label>
                  <input value={customUrl} onChange={(e) => setCustomUrl(e.target.value)} placeholder="https://…/avatar.png" className={inputClass} />
                </div>

                <button onClick={() => setStep(2)} className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold">
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div>
                <h1 className="text-2xl font-bold">What should fans call you?</h1>
                <p className="mt-1 text-sm text-muted-foreground">Your username is your public handle on DisMembership.</p>
                <div className="mt-6 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Username</label>
                    <input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))} placeholder="pixelforge" className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Display name</label>
                    <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Pixel Forge" className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Short bio</label>
                    <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="Indie game dev running a cozy Discord for pixel artists." className={inputClass} />
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button onClick={() => setStep(1)} className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium hover:bg-muted">Back</button>
                  <button onClick={() => setStep(3)} className="btn-primary flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold">Continue</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h1 className="text-2xl font-bold">You're ready to launch</h1>
                <p className="mt-1 text-sm text-muted-foreground">Here's how you'll look to your community.</p>
                <div className="mt-6 flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
                  <img src={chosenAvatar} alt="Your avatar" className="h-14 w-14 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{displayName || username}</p>
                    <p className="truncate text-xs text-muted-foreground">@{username}</p>
                    {bio && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{bio}</p>}
                  </div>
                </div>
                <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 text-primary" /> Create a membership with tiers and perks</li>
                  <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 text-primary" /> Connect your Stripe account so payments land in your bank</li>
                  <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 text-primary" /> Paste your DisMembership link in your Discord server</li>
                </ul>
                <div className="mt-6 flex gap-3">
                  <button onClick={() => setStep(2)} className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium hover:bg-muted">Back</button>
                  <button onClick={finish} disabled={busy} className="btn-primary flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60">
                    {busy ? "Saving…" : "Finish setup"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
