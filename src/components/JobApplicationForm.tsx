import { useState } from "react";
import { toast } from "sonner";
import { Mail, Copy, ClipboardCheck, ArrowUpRight } from "lucide-react";
import { JOBS_CONTACT_EMAIL, jobs } from "@/lib/jobs";

type Q = { id: string; label: string; hint: string; type?: "text" | "long" | "select" | "email"; options?: string[] };

const QUESTIONS: Q[] = [
  { id: "name", label: "1. What's your full name?", hint: "The name you'd like us to call you.", type: "text" },
  { id: "email", label: "2. What's your email address?", hint: "We reply here, usually within a day.", type: "email" },
  {
    id: "role",
    label: "3. Which role are you applying for?",
    hint: "Pick from the 88 open remote roles.",
    type: "select",
    options: jobs.map((j) => `${j.title} — ${j.team}`),
  },
  { id: "location", label: "4. Where in the world are you, and what hours suit you?", hint: "Every role is remote — we just need your time zone.", type: "text" },
  { id: "links", label: "5. Share links we should look at.", hint: "Portfolio, GitHub, Dribbble, a server you run, a video — anything real.", type: "long" },
  { id: "why", label: "6. Why DisMembership, and why this role?", hint: "Write it like a message to a friend. Two or three sentences is plenty.", type: "long" },
  { id: "communities", label: "7. Tell us about a community you're part of or helped run.", hint: "What made it work, and what drove you mad about running it.", type: "long" },
  { id: "proud", label: "8. What's something you built or organised that you're proud of?", hint: "It doesn't have to be work — a server, a club, a small tool all count.", type: "long" },
  { id: "start", label: "9. When could you start, and how many hours a week?", hint: "Full-time, part-time and paid internships all welcome.", type: "text" },
];

export function JobApplicationForm() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const set = (id: string, v: string) => setAnswers((a) => ({ ...a, [id]: v }));

  const missing = QUESTIONS.filter((q) => !(answers[q.id] ?? "").trim());
  const subject = `DisMembership Remotely application — ${answers.role || "open role"} — ${answers.name || "applicant"}`;
  const body = QUESTIONS.map((q) => `${q.label.replace(/^\d+\.\s*/, "")}\n${(answers[q.id] ?? "").trim() || "—"}`).join("\n\n");

  const guard = () => {
    if (missing.length) {
      toast.error(`Please answer all 9 questions — ${missing.length} left.`);
      return false;
    }
    return true;
  };

  const openGmail = () => {
    if (!guard()) return;
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      JOBS_CONTACT_EMAIL,
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      try { window.top!.location.href = url; } catch { window.location.href = url; }
      return;
    }
    toast.success("Gmail opened with your answers — press send.");
  };

  const openMail = () => {
    if (!guard()) return;
    window.location.href = `mailto:${JOBS_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const copy = async () => {
    await navigator.clipboard.writeText(`${subject}\n\n${body}`);
    setCopied(true);
    toast.success("Application copied — paste it into any email app.");
    setTimeout(() => setCopied(false), 2500);
  };

  const inputCls =
    "mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary";

  return (
    <section id="apply" className="mt-16 card-surface rounded-3xl p-7 sm:p-9">
      <div className="text-xs font-semibold uppercase tracking-widest text-primary">Application form</div>
      <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Nine questions. That's the whole application.</h2>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        No CV upload, no account, no tracking system. Answer the nine questions below, then send it straight to Timothy
        from your own Gmail — your answers are filled in for you and nothing is stored on DisMembership until you press send.
      </p>

      <div className="mt-8 space-y-6">
        {QUESTIONS.map((q) => (
          <div key={q.id}>
            <label htmlFor={q.id} className="text-sm font-semibold">{q.label}</label>
            <p className="mt-0.5 text-xs text-muted-foreground">{q.hint}</p>
            {q.type === "long" ? (
              <textarea id={q.id} rows={3} value={answers[q.id] ?? ""} onChange={(e) => set(q.id, e.target.value)} className={`${inputCls} resize-none`} />
            ) : q.type === "select" ? (
              <select id={q.id} value={answers[q.id] ?? ""} onChange={(e) => set(q.id, e.target.value)} className={inputCls}>
                <option value="">Choose a role…</option>
                {q.options!.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input id={q.id} type={q.type === "email" ? "email" : "text"} value={answers[q.id] ?? ""} onChange={(e) => set(q.id, e.target.value)} className={inputCls} />
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button onClick={openGmail} className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold">
          <ArrowUpRight className="h-4 w-4" /> Send with Gmail
        </button>
        <button onClick={openMail} className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold hover:bg-muted">
          <Mail className="h-4 w-4" /> Use my default mail app
        </button>
        <button onClick={copy} className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold hover:bg-muted">
          {copied ? <ClipboardCheck className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />} Copy my answers
        </button>
        <span className="text-xs text-muted-foreground">
          {missing.length === 0 ? "All 9 answered — ready to send." : `${9 - missing.length} of 9 answered`}
        </span>
      </div>

      <p className="mt-5 text-xs text-muted-foreground">
        What happens next: a real reply from Timothy, a 30-minute chat, a small paid trial task in the area you'd own, then
        an offer with the pay band you saw on the listing. Interns are paid too, always.
      </p>
    </section>
  );
}
