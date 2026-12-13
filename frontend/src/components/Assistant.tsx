import { Check, Copy, CornerDownLeft, Sparkles, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { api, type AiContext } from "../lib/api";
import { splitFences } from "../lib/markdown";

type Binding = { context: AiContext; getCode?: () => string; applyCode?: (code: string) => void; suggestions?: string[] };
type Msg = { role: "user" | "ai" | "error"; text: string };

type Ctx = { open: boolean; setOpen: (v: boolean) => void; bind: (b: Binding | null) => void };
const AssistantCtx = createContext<Ctx>({ open: false, setOpen: () => {}, bind: () => {} });
export const useAssistant = () => useContext(AssistantCtx);

/** Pages call this to tell the assistant which tool is open and how to read/write its editor. */
export function useAssistantBinding(b: Binding) {
  const { bind } = useAssistant();
  const ref = useRef(b);
  ref.current = b;
  useEffect(() => {
    bind({
      context: b.context,
      suggestions: b.suggestions,
      getCode: b.getCode ? () => ref.current.getCode?.() ?? "" : undefined,
      applyCode: b.applyCode ? (c) => ref.current.applyCode?.(c) : undefined,
    });
    return () => bind(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [b.context, bind]);
}

const DEFAULT_SUGGESTIONS: Record<AiContext, string[]> = {
  SQL: ["Write a query for the 2nd highest salary", "Explain LEFT JOIN vs INNER JOIN", "Why is my query failing?"],
  Algorithms: ["Explain this in simple words", "When is quick sort O(n²)?", "Give me a dry run on a small input"],
  Programming: ["Find the bug in my code", "Add input validation", "What is the time complexity?"],
  General: ["How should I revise DSA in 2 weeks?", "Explain recursion with an example", "Common SQL interview questions"],
};

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [binding, setBinding] = useState<Binding | null>(null);
  const bind = useCallback((b: Binding | null) => setBinding(b), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "i") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <AssistantCtx.Provider value={{ open, setOpen, bind }}>
      {children}
      <Drawer open={open} onClose={() => setOpen(false)} binding={binding} />
    </AssistantCtx.Provider>
  );
}

function Drawer({ open, onClose, binding }: { open: boolean; onClose: () => void; binding: Binding | null }) {
  const context = binding?.context ?? "General";
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [withCode, setWithCode] = useState(true);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  // newer browsers return a Promise from scrollIntoView, so keep the effect body in braces
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, busy]);
  useEffect(() => {
    if (open) setTimeout(() => box.current?.focus(), 60);
  }, [open]);

  const send = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || busy) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: prompt }]);
    setBusy(true);
    try {
      const code = withCode && binding?.getCode ? binding.getCode().slice(0, 12000) : undefined;
      const { text: answer } = await api.ask(prompt, context, code || undefined);
      setMsgs((m) => [...m, { role: "ai", text: answer }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "error", text: (e as Error).message }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          className="fixed inset-y-0 right-0 z-40 flex w-full max-w-[440px] flex-col border-l border-line bg-bp-deep/97 shadow-2xl backdrop-blur-md"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 36 }}
          aria-label="AI study assistant"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <div className="flex items-center gap-2 font-display text-xl font-bold">
                <Sparkles size={18} className="text-hi" /> Study assistant
              </div>
              <div className="text-sm text-muted">Helping with {context === "General" ? "anything" : context}. Gemini 2.5 Flash.</div>
            </div>
            <div className="flex gap-1">
              {msgs.length > 0 && (
                <button className="rounded-md p-2 text-muted hover:bg-white/5 hover:text-chalk" onClick={() => setMsgs([])} aria-label="Clear conversation">
                  <Trash2 size={17} />
                </button>
              )}
              <button className="rounded-md p-2 text-muted hover:bg-white/5 hover:text-chalk" onClick={onClose} aria-label="Close assistant">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {msgs.length === 0 && (
              <div>
                <p className="text-muted">Ask a question about what you're working on. {binding?.getCode && "Your editor contents are sent along, so you can just say “why doesn't this work?”."}</p>
                <div className="mt-4 flex flex-col items-start gap-2">
                  {(binding?.suggestions ?? DEFAULT_SUGGESTIONS[context]).map((s) => (
                    <button key={s} className="rounded-lg border border-line px-3 py-2 text-left text-[15px] text-chalk hover:border-hi/50 hover:bg-white/5" onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="ml-auto w-fit max-w-[88%] rounded-xl rounded-br-sm bg-hi px-3.5 py-2 font-medium text-bp-ink">
                  {m.text}
                </div>
              ) : m.role === "error" ? (
                <div key={i} className="rounded-lg border border-coral/40 bg-coral/10 px-3.5 py-2 text-[15px] text-coral">
                  {m.text}
                </div>
              ) : (
                <Answer key={i} text={m.text} apply={binding?.applyCode} />
              ),
            )}
            {busy && (
              <div className="flex items-center gap-2 text-sm text-muted">
                <span className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-hi" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
                  ))}
                </span>
                Thinking
              </div>
            )}
            <div ref={end} />
          </div>

          <form
            className="border-t border-line p-4"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <div className="well flex items-end gap-2 p-2 focus-within:border-hi/60">
              <textarea
                ref={box}
                rows={2}
                value={input}
                maxLength={4000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Ask anything…"
                className="max-h-40 flex-1 resize-none bg-transparent px-1 py-1 text-[15px] text-chalk placeholder:text-faint focus:outline-none"
                aria-label="Your question"
              />
              <button className="btn-primary px-3 py-2" disabled={busy || !input.trim()} aria-label="Send">
                <CornerDownLeft size={16} />
              </button>
            </div>
            {binding?.getCode && (
              <label className="mt-2 flex items-center gap-2 text-sm text-muted">
                <input type="checkbox" checked={withCode} onChange={(e) => setWithCode(e.target.checked)} className="accent-[#ffd447]" />
                Include my editor contents
              </label>
            )}
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function Answer({ text, apply }: { text: string; apply?: (code: string) => void }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-chalk">
      {splitFences(text).map((b, i) => (b.type === "text" ? <Prose key={i} text={b.text} /> : <CodeBlock key={i} code={b.code} lang={b.lang} apply={apply} />))}
    </div>
  );
}

/** Minimal, safe markdown: paragraphs, bullet lists, **bold** and `code`. No HTML is ever injected. */
function Prose({ text }: { text: string }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i) =>
      p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith("`") ? <code key={i} className="rounded bg-bp-ink px-1 font-mono text-[13px] text-hi">{p.slice(1, -1)}</code> : p,
    );
  return (
    <>
      {text.trim().split(/\n{2,}/).map((para, i) => {
        const lines = para.split("\n");
        if (lines.every((l) => /^\s*([-*]|\d+\.)\s/.test(l)))
          return (
            <ul key={i} className="list-disc space-y-1 pl-5 marker:text-hi">
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*([-*]|\d+\.)\s/, ""))}</li>)}
            </ul>
          );
        if (/^#{1,4}\s/.test(para)) return <h3 key={i} className="pt-1 text-lg font-bold">{inline(para.replace(/^#+\s/, ""))}</h3>;
        return <p key={i}>{lines.map((l, j) => <span key={j}>{inline(l)}{j < lines.length - 1 && <br />}</span>)}</p>;
      })}
    </>
  );
}

function CodeBlock({ code, lang, apply }: { code: string; lang: string; apply?: (code: string) => void }) {
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState(false);
  return (
    <div className="well overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5 text-xs text-faint">
        <span className="font-mono">{lang || "code"}</span>
        <div className="flex gap-1">
          <button
            className="flex items-center gap-1 rounded px-2 py-1 hover:bg-white/5 hover:text-chalk"
            onClick={() => navigator.clipboard.writeText(code).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)))}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy"}
          </button>
          {apply && (
            <button className="flex items-center gap-1 rounded bg-hi/90 px-2 py-1 font-semibold text-bp-ink hover:bg-hi" onClick={() => (apply(code), setApplied(true))}>
              {applied ? "Inserted" : "Use in editor"}
            </button>
          )}
        </div>
      </div>
      <pre className="max-h-80 overflow-auto p-3 font-mono text-[13px] leading-relaxed text-chalk">{code}</pre>
    </div>
  );
}
