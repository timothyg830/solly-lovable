import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { useServerFn } from "@tanstack/react-start";
import { useCredits } from "@/lib/use-credits";
import { deleteMyAccount } from "@/lib/account.functions";
import { createSollyStripeCheckout } from "@/lib/credits.functions";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/SiteFooter";
import { Upload, Shuffle, Trash2, AlertTriangle, Check, Plus, ExternalLink } from "lucide-react";
import { SOCIALS, ACCENTS, BANNERS, bannerBg, type CustomLink } from "@/lib/creator-profile";

const title = "Account settings — DisMembership";
const description =
  "Manage your DisMembership account: upload a profile picture, update your creator name and bio, and control your data.";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Settings,
});

const AVATAR_STYLES = ["bottts", "fun-emoji", "adventurer", "identicon", "shapes", "thumbs"] as const;
const dicebear = (style: string, seed: string) =>
  `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}`;

const inputClass =
  "mt-1 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary";

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

function Settings() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const runDelete = useServerFn(deleteMyAccount);
  const checkout = useServerFn(createSollyStripeCheckout);
  const [upgrading, setUpgrading] = useState(false);
  const upgrade = async () => {
    setUpgrading(true);
    try {
      const { url } = await checkout({ data: { plan: "stripe_1000" } });
      if (!url) throw new Error("No checkout URL");
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) { try { window.top!.location.href = url; } catch { window.location.href = url; } }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start checkout");
    } finally { setUpgrading(false); }
  };

  const [fetching, setFetching] = useState(true);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [seed, setSeed] = useState("solly");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [socials, setSocials] = useState<Record<string, string>>({});
  const [links, setLinks] = useState<CustomLink[]>([]);
  const [accent, setAccent] = useState("#5865F2");
  const [banner, setBanner] = useState("aurora");
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [bannerUploading, setBannerUploading] = useState(false);
  const bannerRef = useRef<HTMLInputElement>(null);
  const { account } = useCredits(!!user);
  const canBanner = account?.plan === "stripe_1000" || account?.plan === "stripe_5000";

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate({ to: "/auth" }); return; }
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("username, display_name, bio, avatar_url, social_links, custom_links, accent_color, banner_style, banner_url")
        .eq("id", user.id)
        .maybeSingle();
      const fallback = user.email?.split("@")[0] ?? "creator";
      setUsername(data?.username ?? fallback);
      setDisplayName(data?.display_name ?? data?.username ?? fallback);
      setBio(data?.bio ?? "");
      setAvatar(data?.avatar_url ?? dicebear("bottts", fallback));
      setSeed(data?.username ?? fallback);
      setSocials((data?.social_links as Record<string, string>) ?? {});
      setLinks(Array.isArray(data?.custom_links) ? (data!.custom_links as CustomLink[]) : []);
      setAccent(data?.accent_color ?? "#5865F2");
      setBanner(data?.banner_style ?? "aurora");
      setBannerUrl(data?.banner_url ?? null);
      setFetching(false);
    })();
  }, [user, loading, navigate]);

  const upload = async (file: File) => {
    if (!user) return;
    if (!file.type.startsWith("image/")) { toast.error("Pick an image file"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Images must be under 5MB"); return; }
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) { setUploading(false); toast.error("Upload failed. Try again."); return; }
    const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, TEN_YEARS);
    setUploading(false);
    if (!signed?.signedUrl) { toast.error("Could not read the uploaded image"); return; }
    setAvatar(signed.signedUrl);
    toast.success("Picture uploaded — hit Save changes to keep it");
  };

  const uploadBanner = async (file: File) => {
    if (!user || !canBanner) return;
    if (!file.type.startsWith("image/")) { toast.error("Pick an image file"); return; }
    if (file.size > 8 * 1024 * 1024) { toast.error("Banners must be under 8MB"); return; }
    setBannerUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const path = `${user.id}/banner-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) { setBannerUploading(false); toast.error("Upload failed. Try again."); return; }
    const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, TEN_YEARS);
    setBannerUploading(false);
    if (!signed?.signedUrl) { toast.error("Could not read the uploaded image"); return; }
    setBannerUrl(signed.signedUrl);
    toast.success("Banner uploaded — hit Save profile to keep it");
  };

  const save = async () => {
    if (!user) return;
    if (!username.trim()) { toast.error("Pick a username"); return; }
    setSaving(true);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      username: username.trim(),
      display_name: displayName.trim() || username.trim(),
      bio: bio.trim() || null,
      avatar_url: avatar,
      ...(canBanner ? {
      social_links: Object.fromEntries(Object.entries(socials).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)),
      custom_links: links.filter((l) => l.url.trim()).map((l) => ({ label: l.label.trim(), url: l.url.trim() })),
      accent_color: accent,
      banner_style: banner,
      banner_url: bannerUrl,
      } : {}),
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Settings saved");
  };

  const destroy = async () => {
    if (confirm !== "DELETE") { toast.error('Type DELETE to confirm'); return; }
    setDeleting(true);
    try {
      await runDelete({});
      await supabase.auth.signOut();
      toast.success("Your account and all of its data are gone.");
      window.location.href = "/";
    } catch {
      setDeleting(false);
      toast.error("Could not delete the account. Please try again.");
    }
  };

  if (loading || fetching) {
    return (
      <div className="min-h-screen">
        <Nav />
        <div className="mx-auto max-w-3xl px-6 py-24 text-sm text-muted-foreground">Loading your settings…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="text-4xl font-bold text-gradient">Settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your profile picture and name are what members see on your membership pages.
        </p>

        {/* Avatar */}
        <section className="card-surface mt-10 rounded-2xl p-7">
          <h2 className="text-lg font-semibold">Profile picture</h2>
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <img
              src={avatar}
              alt="Your DisMembership profile picture"
              className="h-24 w-24 rounded-2xl border border-border object-cover"
            />
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                <Upload className="h-4 w-4" /> {uploading ? "Uploading…" : "Upload your own"}
              </button>
              <button
                onClick={() => {
                  const style = AVATAR_STYLES[Math.floor(Math.random() * AVATAR_STYLES.length)];
                  const next = Math.random().toString(36).slice(2, 8);
                  setSeed(next);
                  setAvatar(dicebear(style, next));
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium hover:bg-muted"
              >
                <Shuffle className="h-4 w-4" /> Surprise me
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }}
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {AVATAR_STYLES.map((s) => (
              <button
                key={s}
                onClick={() => setAvatar(dicebear(s, seed))}
                className="rounded-xl border border-border bg-surface p-1.5 hover:border-primary"
                aria-label={`Use ${s} avatar`}
              >
                <img src={dicebear(s, seed)} alt={`${s} avatar preview`} className="h-10 w-10 rounded-lg" />
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">PNG, JPG, GIF or WebP up to 5MB.</p>
        </section>

        {/* Account details */}
        <section className="card-surface mt-6 rounded-2xl p-7">
          <h2 className="text-lg font-semibold">Account details</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium" htmlFor="username">Username</label>
              <input id="username" className={inputClass} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="pixelforge" />
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor="display">Display name</label>
              <input id="display" className={inputClass} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Pixel Forge" />
            </div>
          </div>
          <div className="mt-5">
            <label className="text-sm font-medium" htmlFor="bio">Bio</label>
            <textarea id="bio" rows={3} className={inputClass} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="What is your community about?" />
          </div>
          <div className="mt-5">
            <label className="text-sm font-medium" htmlFor="email">Email</label>
            <input id="email" className={`${inputClass} opacity-60`} value={user?.email ?? ""} disabled />
          </div>
          <button
            onClick={save}
            disabled={saving}
            className="btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            <Check className="h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
          </button>
        </section>

        {/* Creator profile */}
        <section className="card-surface mt-6 rounded-2xl p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-semibold">Creator profile <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">New</span><span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">DisMembership Stripe 1000</span></h2>
            {username && <Link to="/u/$username" params={{ username }} className="inline-flex items-center gap-1 text-sm font-medium text-primary">View public profile <ExternalLink className="h-3.5 w-3.5" /></Link>}
          </div>
          {!canBanner && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-primary/40 bg-primary/10 p-4">
              <p className="flex-1 text-sm">The creator profile is part of <span className="font-semibold">DisMembership Stripe 1000</span>. Upgrade to customize your banner, accent, socials and links.</p>
              <button onClick={upgrade} disabled={upgrading} className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60">{upgrading ? "Opening…" : "Upgrade to unlock"}</button>
            </div>
          )}
          <div className={canBanner ? "" : "pointer-events-none select-none opacity-40"} aria-disabled={!canBanner}>
          <p className="mt-1 text-sm text-muted-foreground">Your public page shows the Discord servers and memberships you own, plus your socials and links.</p>
          <div className="mt-5 h-24 rounded-xl bg-cover bg-center" style={{ background: bannerUrl ? `center / cover no-repeat url("${bannerUrl}")` : bannerBg(banner, accent) }} />
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface/50 p-3">
            <span className="text-sm font-medium">Custom banner</span>
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">DisMembership Stripe 1000</span>
            <div className="ml-auto flex gap-2">
              {canBanner ? (
                <>
                  <button onClick={() => bannerRef.current?.click()} disabled={bannerUploading} className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60"><Upload className="h-3 w-3" /> {bannerUploading ? "Uploading…" : "Upload banner"}</button>
                  {bannerUrl && <button onClick={() => setBannerUrl(null)} className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-destructive">Remove</button>}
                </>
              ) : (
                <button onClick={upgrade} disabled={upgrading} className="btn-primary rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-60">{upgrading ? "Opening…" : "Upgrade to unlock"}</button>
              )}
            </div>
            <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadBanner(f); e.target.value = ""; }} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">Banner</span>
            {BANNERS.map((b) => (
              <button key={b} onClick={() => setBanner(b)} className={`h-8 w-14 rounded-lg border-2 ${banner === b ? "border-foreground" : "border-transparent"}`} style={{ background: bannerBg(b, accent) }} aria-label={`${b} banner`} />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">Accent</span>
            {ACCENTS.map((c) => (
              <button key={c} onClick={() => setAccent(c)} className={`h-7 w-7 rounded-full border-2 ${accent === c ? "border-foreground" : "border-transparent"}`} style={{ background: c }} aria-label={`Accent ${c}`} />
            ))}
          </div>
          <h3 className="mt-6 text-sm font-semibold">Social links</h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {SOCIALS.map((s) => (
              <div key={s.key}>
                <label className="text-xs font-medium text-muted-foreground">{s.label}</label>
                <input className={inputClass} value={socials[s.key] ?? ""} placeholder={s.placeholder} onChange={(e) => setSocials((p) => ({ ...p, [s.key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Custom links</h3>
            <button onClick={() => setLinks((l) => [...l, { label: "", url: "" }])} disabled={links.length >= 10} className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50"><Plus className="h-3 w-3" /> Add link</button>
          </div>
          <div className="mt-2 space-y-2">
            {links.length === 0 && <p className="text-xs text-muted-foreground">Add links to your store, portfolio, schedule — anything.</p>}
            {links.map((l, i) => (
              <div key={i} className="flex gap-2">
                <input className={`${inputClass} mt-0 w-1/3`} value={l.label} placeholder="Label" onChange={(e) => setLinks((p) => p.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
                <input className={`${inputClass} mt-0 flex-1`} value={l.url} placeholder="https://" onChange={(e) => setLinks((p) => p.map((x, j) => j === i ? { ...x, url: e.target.value } : x))} />
                <button onClick={() => setLinks((p) => p.filter((_, j) => j !== i))} className="rounded-xl border border-border px-3 text-muted-foreground hover:text-destructive" aria-label="Remove link"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button onClick={save} disabled={saving} className="btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"><Check className="h-4 w-4" /> {saving ? "Saving…" : "Save profile"}</button>
          </div>
        </section>

        {/* Payouts pointer */}
        <section className="card-surface mt-6 rounded-2xl p-7">
          <h2 className="text-lg font-semibold">Payouts</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Paid tiers pay out to the Stripe account saved on each membership. Add or change it from the membership
            editor.
          </p>
          <Link to="/dashboard" className="mt-4 inline-flex text-sm font-medium text-primary">Open dashboard →</Link>
        </section>

        {/* Danger zone */}
        <section className="mt-6 rounded-2xl border border-destructive/50 bg-destructive/5 p-7">
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Danger zone</h2>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Deleting your account is permanent. Your memberships disappear from the discovery directory, their tiers and
            member lists are erased, your fundraisers are removed, and your profile, votes and feature requests are lost.
            This cannot be undone.
          </p>
          <label className="mt-5 block text-sm font-medium" htmlFor="confirm">Type DELETE to confirm</label>
          <input id="confirm" className={inputClass} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="DELETE" />
          <button
            onClick={destroy}
            disabled={deleting || confirm !== "DELETE"}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-destructive px-5 py-2.5 text-sm font-semibold text-destructive-foreground hover:opacity-90 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" /> {deleting ? "Deleting…" : "Delete my account"}
          </button>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
