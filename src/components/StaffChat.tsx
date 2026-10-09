import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Send, MessageSquare, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Mem = { id: string; slug: string; name: string };
type Msg = { id: string; user_id: string; body: string | null; image_url: string | null; created_at: string };

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

export function StaffChat({ memberships, userId }: { memberships: Mem[]; userId?: string }) {
  const [selected, setSelected] = useState(memberships[0]?.id ?? "");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (!selected && memberships[0]) setSelected(memberships[0].id); }, [memberships, selected]);

  const load = async (mid: string) => {
    if (!mid) return;
    const { data } = await supabase.from("membership_staff_messages").select("id,user_id,body,image_url,created_at").eq("membership_id", mid).order("created_at").limit(200);
    const rows = (data ?? []) as Msg[];
    setMsgs(rows);
    const ids = [...new Set(rows.map((r) => r.user_id))].filter((id) => !names[id]);
    if (ids.length) {
      const { data: p } = await supabase.from("profiles").select("id,display_name,username").in("id", ids);
      setNames((n) => ({ ...n, ...Object.fromEntries((p ?? []).map((x) => [x.id, x.display_name || x.username || "Team member"])) }));
    }
  };

  useEffect(() => {
    load(selected);
    const t = setInterval(() => load(selected), 5000);
    return () => clearInterval(t);
  }, [selected]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [msgs.length]);

  const upload = async (file: File) => {
    if (!userId) return;
    if (!file.type.startsWith("image/")) return toast.error("Pick an image file");
    if (file.size > 8 * 1024 * 1024) return toast.error("Images must be under 8MB");
    setBusy(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const path = `${userId}/staff-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file);
    if (error) { setBusy(false); return toast.error("Upload failed"); }
    const { data } = await supabase.storage.from("avatars").createSignedUrl(path, TEN_YEARS);
    setBusy(false);
    setImage(data?.signedUrl ?? null);
  };

  const send = async () => {
    if (!userId || !selected || (!text.trim() && !image)) return;
    setBusy(true);
    const { error } = await supabase.from("membership_staff_messages").insert({ membership_id: selected, user_id: userId, body: text.trim() || null, image_url: image });
    setBusy(false);
    if (error) return toast.error(error.message);
    setText(""); setImage(null);
    load(selected);
  };

  if (!memberships.length) return null;

  return (
    <section className="card-surface rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-semibold"><MessageSquare className="h-4 w-4" /> Team messages
          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">New</span></h3>
        <select value={selected} onChange={(e) => setSelected(e.target.value)} className="rounded-xl border border-border bg-surface px-3 py-2 text-sm">
          {memberships.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Owner and staff chat here and share images for your upcoming membership and Discord server.</p>
      <div className="mt-4 h-80 space-y-3 overflow-y-auto rounded-xl border border-border bg-surface/40 p-3">
        {msgs.length === 0 && <p className="text-sm text-muted-foreground">No messages yet — say hi to your team.</p>}
        {msgs.map((m) => {
          const mine = m.user_id === userId;
          return (
            <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              <span className="text-[10px] text-muted-foreground">{mine ? "You" : names[m.user_id] ?? "Team member"} · {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
              <div className={`mt-0.5 max-w-[80%] rounded-2xl px-3 py-2 text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                {m.image_url && <a href={m.image_url} target="_blank" rel="noreferrer"><img src={m.image_url} alt="Shared by team" className="mb-1 max-h-56 rounded-lg" /></a>}
                {m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      {image && (
        <div className="relative mt-3 inline-block">
          <img src={image} alt="Attachment preview" className="h-20 rounded-lg border border-border" />
          <button onClick={() => setImage(null)} className="absolute -right-2 -top-2 rounded-full bg-background p-0.5 border border-border" aria-label="Remove image"><X className="h-3 w-3" /></button>
        </div>
      )}
      <div className="mt-3 flex gap-2">
        <button onClick={() => fileRef.current?.click()} disabled={busy} className="rounded-xl border border-border px-3 hover:bg-muted" aria-label="Attach image"><ImagePlus className="h-4 w-4" /></button>
        <input value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder="Message your team…" className="flex-1 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary" />
        <button onClick={send} disabled={busy} className="btn-primary inline-flex items-center gap-1 rounded-xl px-4 text-sm font-semibold disabled:opacity-60"><Send className="h-4 w-4" /></button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} />
      </div>
    </section>
  );
}
