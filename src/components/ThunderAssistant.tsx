import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { MessageSquarePlus, Send, Trash2, X, History } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { askThunder } from "@/lib/thunder.functions";
import thunder from "@/assets/solly-404-thunder.png";

type Msg = { role: "user" | "assistant"; text: string };
type Thread = { id: string; title: string; updatedAt: number; messages: Msg[] };
const KEY = "solly-thunder-threads";

function load(): Thread[] {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(t) ? t : [];
  } catch {
    return [];
  }
}
const newThread = (): Thread => ({ id: crypto.randomUUID(), title: "New chat", updatedAt: Date.now(), messages: [] });

export function ThunderAssistant() {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState("");
  const [showList, setShowList] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!open || activeId) return;
    let t = load();
    if (!t.length) {
      t = [newThread()];
      localStorage.setItem(KEY, JSON.stringify(t));
    }
    setThreads(t);
    setActiveId(t[0].id);
  }, [open, activeId]);

  const save = (next: Thread[]) => {
    setThreads(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };
  const active = threads.find((t) => t.id === activeId);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
    if (open && !busy) inputRef.current?.focus();
  }, [active?.messages.length, open, busy, showList]);

  const send = async () => {
    const q = text.trim();
    if (!q || !active || busy) return;
    const msgs: Msg[] = [...active.messages, { role: "user", text: q }];
    const title = active.messages.length ? active.title : q.slice(0, 40);
    let next = threads.map((t) => (t.id === active.id ? { ...t, title, messages: msgs, updatedAt: Date.now() } : t));
    save(next);
    setText("");
    setBusy(true);
    try {
      const r = await askThunder({ data: { messages: msgs.slice(-20) } });
      const reply = "text" in r && r.text ? r.text : ("error" in r && r.error) || "Thunder couldn't reply.";
      next = next.map((t) => (t.id === active.id ? { ...t, messages: [...msgs, { role: "assistant", text: reply }], updatedAt: Date.now() } : t));
      save(next);
    } catch {
      next = next.map((t) => (t.id === active.id ? { ...t, messages: [...msgs, { role: "assistant", text: "Thunder couldn't reply. Please try again." }] } : t));
      save(next);
    } finally {
      setBusy(false);
    }
  };

  const create = () => {
    const t = newThread();
    save([t, ...threads]);
    setActiveId(t.id);
    setShowList(false);
  };
  const remove = (id: string) => {
    let next = threads.filter((t) => t.id !== id);
    if (!next.length) next = [newThread()];
    save(next);
    if (id === activeId) setActiveId(next[0].id);
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <img src={thunder} alt="" className="h-8 w-8 rounded-full bg-primary/20 object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Thunder</p>
              <p className="truncate text-xs text-muted-foreground">{showList ? "Your conversations" : active?.title}</p>
            </div>
            {signedIn && (
              <>
                <button aria-label="Conversations" onClick={() => setShowList((v) => !v)} className="rounded-md p-1.5 hover:bg-muted"><History className="h-4 w-4" /></button>
                <button aria-label="New conversation" onClick={create} className="rounded-md p-1.5 hover:bg-muted"><MessageSquarePlus className="h-4 w-4" /></button>
              </>
            )}
            <button aria-label="Close Thunder" onClick={() => setOpen(false)} className="rounded-md p-1.5 hover:bg-muted"><X className="h-4 w-4" /></button>
          </div>

          {!signedIn ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <img src={thunder} alt="Thunder" className="h-24 w-24 object-contain" />
              <p className="text-sm text-muted-foreground">Sign in so Thunder can help you plan and manage your memberships.</p>
              <Link to="/auth" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Sign in</Link>
            </div>
          ) : showList ? (
            <div className="flex-1 overflow-y-auto p-2">
              {threads.map((t) => (
                <div key={t.id} className={`flex items-center gap-1 rounded-lg ${t.id === activeId ? "bg-muted" : ""}`}>
                  <button onClick={() => { setActiveId(t.id); setShowList(false); }} className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm">{t.title}</button>
                  <button aria-label="Delete conversation" onClick={() => remove(t.id)} className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
                {!active?.messages.length && (
                  <div className="space-y-2 text-muted-foreground">
                    <p>Zap! I'm Thunder ⚡ Ask me about tiers, pricing, perks, launches or growing your members.</p>
                    {["Suggest perks for my top tier", "How should I price my membership?", "Plan a launch for next week"].map((s) => (
                      <button key={s} onClick={() => setText(s)} className="block w-full rounded-lg border border-border px-3 py-2 text-left hover:bg-muted">{s}</button>
                    ))}
                  </div>
                )}
                {active?.messages.map((m, i) => (
                  <div key={i} className={m.role === "user" ? "ml-8 rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground" : "mr-4 whitespace-pre-wrap"}>{m.text}</div>
                ))}
                {busy && <p className="animate-pulse text-muted-foreground">Thunder is thinking…</p>}
                <div ref={endRef} />
              </div>
              <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-border p-2">
                <textarea
                  ref={inputRef}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  rows={1}
                  maxLength={4000}
                  placeholder="Ask Thunder…"
                  className="max-h-28 min-h-10 flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button type="submit" aria-label="Send" disabled={busy || !text.trim()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
              </form>
            </>
          )}
        </div>
      )}
      <button
        aria-label={open ? "Close Thunder" : "Open Thunder assistant"}
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-4 right-4 z-50 h-16 w-16 overflow-hidden rounded-full border-2 border-primary bg-card shadow-xl transition-transform hover:scale-105"
      >
        <img src={thunder} alt="Thunder" className="h-full w-full object-cover" />
      </button>
    </>
  );
}
