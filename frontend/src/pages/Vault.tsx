import { Check, Copy, Play, Plus, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAssistant, useAssistantBinding } from "../components/Assistant";
import { Editor, langOf } from "../components/Editor";
import { Field, Modal, TitleBlock, useDebounced, useToast } from "../components/ui";
import { api, timeAgo, type Snippet, type SnippetIn } from "../lib/api";
import { load, save } from "../lib/storage";
import { LANGS, MODULES, TOPICS, type Lang } from "../lib/vault";

export function Vault() {
  const [params, setParams] = useSearchParams();
  const [lang, setLangState] = useState<Lang>(() => load("bitstruq.vault.lang", "C"));
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { setOpen } = useAssistant();
  const id = params.get("topic") ?? TOPICS[0].id;
  const topic = TOPICS.find((t) => t.id === id) ?? TOPICS[0];
  const setLang = (l: Lang) => (setLangState(l), save("bitstruq.vault.lang", l));
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? TOPICS.filter((t) => `${t.title} ${t.summary} ${t.module}`.toLowerCase().includes(s)) : TOPICS;
  }, [q]);

  useAssistantBinding({
    context: "Algorithms",
    getCode: () => `Topic: ${topic.title}\n\n${topic.code[lang]}`,
    suggestions: [`Explain ${topic.title} step by step`, `Do a dry run of this ${lang} code`, `What do interviewers ask about ${topic.title}?`],
  });

  return (
    <main className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
      <TitleBlock
        title="Algo Vault"
        purpose="The PPS and DSA syllabus, one topic at a time: a short explanation, the cost, and a complete program in four languages. Every program is compiled and run in CI against its expected output."
        facts={[
          { k: "Topics", v: TOPICS.length },
          { k: "Programs", v: TOPICS.length * 4 },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <nav className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto" aria-label="Topics">
          <label className="relative mb-3 block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input className="field pl-9" placeholder="Search topics" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search topics" />
          </label>
          {MODULES.map((m) => {
            const items = filtered.filter((t) => t.module === m);
            if (!items.length) return null;
            return (
              <div key={m} className="mb-3">
                <div className="px-2 pb-1 text-[13px] font-semibold text-faint">{m}</div>
                {items.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setParams({ topic: t.id })}
                    aria-current={t.id === topic.id}
                    className={`block w-full rounded-md px-2 py-1.5 text-left text-[15px] transition-colors ${t.id === topic.id ? "bg-hi text-bp-ink font-semibold" : "text-muted hover:bg-white/5 hover:text-chalk"}`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            );
          })}
          {filtered.length === 0 && <p className="px-2 text-sm text-muted">No topic matches “{q}”.</p>}
        </nav>

        <article className="min-w-0">
          <div className="text-sm font-semibold text-sky">{topic.module}</div>
          <h2 className="mt-1 text-4xl font-bold">{topic.title}</h2>
          <div className="mt-4 grid gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
            <div>
              <p className="max-w-[68ch] text-[17px] leading-relaxed text-chalk/90">{topic.summary}</p>
              <ul className="mt-4 max-w-[68ch] list-disc space-y-1.5 pl-5 text-muted marker:text-hi">
                {topic.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <dl className="grid h-fit grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line text-sm xl:grid-cols-1">
              <div className="bg-bp-deep px-4 py-3">
                <dt className="text-faint">Time</dt>
                <dd className="font-mono text-lg font-semibold text-hi">{topic.time}</dd>
              </div>
              <div className="bg-bp-deep px-4 py-3">
                <dt className="text-faint">Space</dt>
                <dd className="font-mono text-lg font-semibold text-chalk">{topic.space}</dd>
              </div>
            </dl>
          </div>

          <div className="panel mt-6 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-3 py-2">
              <div className="flex gap-1" role="tablist" aria-label="Language">
                {LANGS.map((l) => (
                  <button key={l} role="tab" aria-selected={l === lang} className="tab" onClick={() => setLang(l)}>
                    {l}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost py-1.5 text-sm" onClick={() => navigator.clipboard.writeText(topic.code[lang]).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)))}>
                  {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy"}
                </button>
                <button className="btn-ghost py-1.5 text-sm" onClick={() => setOpen(true)}>
                  <Sparkles size={15} className="text-hi" /> Explain
                </button>
                <button className="btn-primary py-1.5 text-sm" onClick={() => navigate("/playground", { state: { lang, code: topic.code[lang], stdin: topic.stdin } })}>
                  <Play size={15} /> Run in playground
                </button>
              </div>
            </div>
            <div className="bg-bp-ink/60">
              <Editor value={topic.code[lang]} lang={langOf(lang)} readOnly minHeight="200px" maxHeight="560px" label={`${topic.title} in ${lang}`} />
            </div>
            <div className="grid border-t border-line sm:grid-cols-2">
              {topic.stdin && (
                <div className="border-b border-line p-4 sm:border-b-0 sm:border-r">
                  <div className="mb-1 text-[13px] font-semibold text-faint">Input</div>
                  <pre className="font-mono text-[13px] text-chalk/85">{topic.stdin}</pre>
                </div>
              )}
              <div className={`p-4 ${topic.stdin ? "" : "sm:col-span-2"}`}>
                <div className="mb-1 text-[13px] font-semibold text-faint">Output</div>
                <pre className="font-mono text-[13px] text-mint">{topic.expected[lang]}</pre>
              </div>
            </div>
          </div>
          <Community />
        </article>
      </div>
    </main>
  );
}

const EMPTY: SnippetIn = { title: "", language: "C++", complexity: "", code: "", notes: "" };

function Community() {
  const toast = useToast();
  const [items, setItems] = useState<Snippet[]>([]);
  const [total, setTotal] = useState(0);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const dq = useDebounced(q);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  const fetchPage = (offset: number) =>
    api
      .snippets(dq, offset)
      .then((p) => {
        setItems((xs) => (offset ? [...xs, ...p.items] : p.items));
        setTotal(p.total);
        setState("ok");
      })
      .catch((e) => (setErr(e.message), setState("error")));

  useEffect(() => {
    setState("loading");
    fetchPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFormErr("");
    try {
      const s = await api.addSnippet(form);
      setItems((xs) => [s, ...xs]);
      setTotal((t) => t + 1);
      setForm(EMPTY);
      setOpen(false);
      toast("Snippet shared");
    } catch (er) {
      setFormErr((er as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-14" aria-labelledby="community">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="community" className="text-2xl font-bold">
            Community snippets
          </h2>
          <p className="text-muted">Shortcuts and templates shared by other students{state === "ok" ? `: ${total}` : ""}.</p>
        </div>
        <div className="flex gap-2">
          <input className="field w-56" placeholder="Search snippets" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search snippets" />
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> Share
          </button>
        </div>
      </div>
      {state === "loading" && <div className="grid gap-3 md:grid-cols-2">{[0, 1].map((i) => <div key={i} className="panel h-36 animate-pulse" />)}</div>}
      {state === "error" && (
        <div className="panel p-5 text-muted">
          Couldn't load snippets: {err}{" "}
          <button className="font-semibold text-hi" onClick={() => (setState("loading"), fetchPage(0))}>
            Try again
          </button>
        </div>
      )}
      {state === "ok" && items.length === 0 && <div className="panel p-6 text-muted">{dq ? `Nothing matches “${dq}”.` : "No snippets yet. Share the first one."}</div>}
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((s) => (
          <div key={s.id} className="panel flex flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-3 p-4 pb-2">
              <div>
                <h3 className="font-sans text-[17px] font-semibold">{s.title}</h3>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <span className="tag">{s.language}</span>
                  {s.complexity && <span className="tag font-mono text-hi">{s.complexity}</span>}
                  <span className="text-xs text-faint">{timeAgo(s.created_at)}</span>
                </div>
              </div>
              <button className="rounded-md p-1.5 text-muted hover:bg-white/5 hover:text-chalk" onClick={() => navigator.clipboard.writeText(s.code).then(() => toast("Copied"))} aria-label={`Copy ${s.title}`}>
                <Copy size={15} />
              </button>
            </div>
            <pre className={`mx-4 overflow-auto rounded-md bg-bp-ink p-3 font-mono text-[12.5px] text-chalk/90 ${expanded === s.id ? "max-h-[480px]" : "max-h-36"}`}>{s.code}</pre>
            {s.code.split("\n").length > 7 && (
              <button className="mx-4 mt-1 self-start text-sm text-sky hover:underline" onClick={() => setExpanded(expanded === s.id ? null : s.id)}>
                {expanded === s.id ? "Show less" : "Show all"}
              </button>
            )}
            {s.notes && <p className="px-4 pb-4 pt-2 text-sm text-muted">{s.notes}</p>}
            {!s.notes && <div className="pb-4" />}
          </div>
        ))}
      </div>
      {state === "ok" && items.length < total && (
        <button className="btn-ghost mt-4" onClick={() => fetchPage(items.length)}>
          Load more
        </button>
      )}

      <Modal title="Share a snippet" open={open} onClose={() => setOpen(false)} wide>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Title">
            <input className="field" required minLength={2} maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Sliding window maximum" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Language">
              <select className="field" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                {["C", "C++", "Python", "Java", "SQL"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </Field>
            <Field label="Complexity" hint="optional">
              <input className="field font-mono" maxLength={40} value={form.complexity} onChange={(e) => setForm({ ...form, complexity: e.target.value })} placeholder="O(n)" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Code">
              <div className="well overflow-hidden">
                <Editor value={form.code} onChange={(code) => setForm({ ...form, code })} lang={langOf(form.language)} minHeight="200px" maxHeight="360px" label="Snippet code" />
              </div>
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Notes" hint="optional" error={formErr}>
              <input className="field" maxLength={1000} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="When to use it, edge cases…" />
            </Field>
          </div>
          <button className="btn-primary sm:col-span-2" disabled={busy || !form.title.trim() || !form.code.trim()}>
            {busy ? "Sharing…" : "Share snippet"}
          </button>
        </form>
      </Modal>
    </section>
  );
}
