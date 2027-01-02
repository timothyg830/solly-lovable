import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MessageSquare, Send, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Thread = { id: string; subject: string; status: string; created_at: string };
type Message = { id: string; body: string; is_staff: boolean; created_at: string };

export function SupportInbox({
  userId,
  isSubscriber,
  onUpgrade,
}: {
  userId?: string;
  isSubscriber: boolean;
  onUpgrade: () => void;
}) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [subject, setSubject] = useState("");
  const [first, setFirst] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  const loadThreads = async () => {
    const { data } = await supabase
      .from("support_threads")
      .select("id,subject,status,created_at")
      .order("created_at", { ascending: false });
    setThreads((data ?? []) as Thread[]);
  };

  useEffect(() => { if (userId) void loadThreads(); }, [userId]);

  useEffect(() => {
    if (!active) { setMessages([]); return; }
    void (async () => {
      const { data } = await supabase
        .from("support_messages")
        .select("id,body,is_staff,created_at")
        .eq("thread_id", active)
        .order("created_at", { ascending: true });
      setMessages((data ?? []) as Message[]);
    })();
  }, [active]);

  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    if (!isSubscriber) { onUpgrade(); return; }
    if (!subject.trim() || !first.trim()) { toast.error("Add a subject and a message"); return; }
    setBusy(true);
    const { data: thread, error } = await supabase
      .from("support_threads")
      .insert({ user_id: userId, subject: subject.trim() })
      .select("id,subject,status,created_at")
      .single();
    if (error || !thread) { setBusy(false); toast.error(error?.message ?? "Could not start the conversation"); return; }
    await supabase.from("support_messages").insert({ thread_id: thread.id, user_id: userId, body: first.trim() });
    setBusy(false);
    setSubject(""); setFirst("");
    toast.success("Sent — the DisMembership team replies here and by DM.");
    await loadThreads();
    setActive(thread.id);
  };

  const send = async () => {
    if (!userId || !active || !reply.trim()) return;
    const body = reply.trim();
    setReply("");
    const { error } = await supabase.from("support_messages").insert({ thread_id: active, user_id: userId, body });
    if (error) { toast.error(error.message); return; }
    setMessages((m) => [...m, { id: crypto.randomUUID(), body, is_staff: false, created_at: new Date().toISOString() }]);
  };

  return (
    <div className="space-y-6">
      {!isSubscriber && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm">
          <span className="inline-flex items-center gap-2"><Lock className="h-4 w-4 text-primary" /> Priority DM support is included with DisMembership Stripe.</span>
          <button onClick={onUpgrade} className="btn-primary rounded-lg px-3 py-1.5 text-xs font-semibold">Unlock it</button>
        </div>
      )}

      <form onSubmit={start} className="card-surface space-y-3 rounded-2xl p-5">
        <div>
          <label className="text-xs font-semibold uppercase text-muted-foreground">Subject</label>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Payouts didn't arrive"
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-muted-foreground">Message</label>
          <textarea rows={3} value={first} onChange={(e) => setFirst(e.target.value)} placeholder="Tell us what's happening…"
            className="mt-1 w-full resize-none rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={busy} className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60">
            <Send className="h-3.5 w-3.5" /> {busy ? "Sending…" : "Start conversation"}
          </button>
        </div>
      </form>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="card-surface rounded-2xl p-2">
          {threads.length === 0 ? (
            <div className="p-4 text-xs text-muted-foreground">No conversations yet.</div>
          ) : threads.map((t) => (
            <button key={t.id} onClick={() => setActive(t.id)}
              className={`w-full rounded-xl px-3 py-2 text-left text-sm ${active === t.id ? "bg-primary/15 text-foreground" : "hover:bg-muted"}`}>
              <div className="truncate font-medium">{t.subject}</div>
              <div className="text-[11px] text-muted-foreground">{t.status} · {new Date(t.created_at).toLocaleDateString()}</div>
            </button>
          ))}
        </div>
        <div className="card-surface flex min-h-[240px] flex-col rounded-2xl p-4">
          {!active ? (
            <div className="m-auto text-center text-sm text-muted-foreground">
              <MessageSquare className="mx-auto h-8 w-8" />
              <p className="mt-2">Pick a conversation to read it.</p>
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-2 overflow-y-auto">
                {messages.map((m) => (
                  <div key={m.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.is_staff ? "bg-surface" : "ml-auto bg-primary/20"}`}>
                    {m.body}
                    <div className="mt-1 text-[10px] text-muted-foreground">{m.is_staff ? "DisMembership team" : "You"} · {new Date(m.created_at).toLocaleTimeString()}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input value={reply} onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void send(); } }}
                  placeholder="Write a reply…"
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
                <button onClick={() => void send()} className="btn-primary rounded-lg px-3 py-2 text-xs font-semibold">Send</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
