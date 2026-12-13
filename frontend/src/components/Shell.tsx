import { Code2, ExternalLink, Menu, MessageSquare, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { api } from "../lib/api";
import { useAssistant } from "./Assistant";
import { Field, Modal, useToast } from "./ui";

export const REPO = "https://github.com/amannraj0/BITStruq";
export const LINKEDIN = "https://www.linkedin.com/in/aman-raj-a46aa431b";

export const NAV = [
  { to: "/sql", label: "SQL Sandbox" },
  { to: "/vault", label: "Algo Vault" },
  { to: "/playground", label: "Playground" },
  { to: "/exchange", label: "Campus Exchange" },
];

export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#ffd447" strokeWidth="3.2" strokeLinecap="round">
        <path d="M32 17 L19 33 M32 17 L45 33 M19 33 L12 48 M19 33 L26 48" />
      </g>
      <g fill="#eaf0ff">
        <circle cx="32" cy="16" r="6" />
        <circle cx="19" cy="33" r="5" />
        <circle cx="45" cy="33" r="5" />
        <circle cx="12" cy="48" r="4" />
        <circle cx="26" cy="48" r="4" />
      </g>
    </svg>
  );
}

export function Nav() {
  const { setOpen } = useAssistant();
  const [menu, setMenu] = useState(false);
  const loc = useLocation();
  useEffect(() => {
    setMenu(false);
  }, [loc.pathname]);
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bp/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="BITStruq home">
          <Mark />
          <span className="font-display text-[22px] font-bold tracking-tight">
            BIT<span className="text-hi">Struq</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Tools">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => `rounded-md px-3 py-2 text-[15px] font-semibold transition-colors ${isActive ? "text-hi" : "text-muted hover:text-chalk"}`}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn-ghost py-1.5" onClick={() => setOpen(true)}>
            <Sparkles size={16} className="text-hi" /> Ask AI <span className="kbd hidden sm:inline">{isMac ? "⌘" : "Ctrl"} I</span>
          </button>
          <button className="rounded-md p-2 text-muted hover:text-chalk md:hidden" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menu && (
        <nav className="border-t border-line px-4 py-2 md:hidden" aria-label="Tools">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `block rounded-md px-3 py-2.5 font-semibold ${isActive ? "text-hi" : "text-chalk"}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const [kind, setKind] = useState<"feedback" | "contact" | null>(null);
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="text-[15px] text-muted">
          Built by <a href={LINKEDIN} className="font-semibold text-chalk hover:text-hi">Aman Raj</a>, B.Tech CSE, BIT Mesra.{" "}
          <a href="/api/docs" className="hover:text-chalk">API docs</a>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost py-1.5" onClick={() => setKind("feedback")}>
            <MessageSquare size={16} /> Send feedback
          </button>
          <button className="btn-ghost py-1.5" onClick={() => setKind("contact")}>
            Contact
          </button>
          <a className="btn-ghost py-1.5" href={REPO} target="_blank" rel="noreferrer">
            <Code2 size={16} /> Source
          </a>
          <a className="btn-ghost py-1.5" href={LINKEDIN} target="_blank" rel="noreferrer">
            <ExternalLink size={16} /> LinkedIn
          </a>
        </div>
      </div>
      <FeedbackModal kind={kind} onClose={() => setKind(null)} />
    </footer>
  );
}

function FeedbackModal({ kind, onClose }: { kind: "feedback" | "contact" | null; onClose: () => void }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.feedback({ kind: kind ?? "feedback", name, message, website: trap });
      toast(kind === "contact" ? "Message sent. Aman will get back to you." : "Thanks, feedback sent.");
      setMessage("");
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title={kind === "contact" ? "Contact the developer" : "Send feedback"} open={kind !== null} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Your name" hint="optional">
          <input className="field" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label={kind === "contact" ? "Message (include how to reach you)" : "What should be better?"} error={error}>
          <textarea className="field min-h-32" required minLength={3} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
        </Field>
        <input className="hidden" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} aria-hidden="true" />
        <button className="btn-primary w-full" disabled={busy || message.trim().length < 3}>
          {busy ? "Sending…" : "Send"}
        </button>
      </form>
    </Modal>
  );
}
