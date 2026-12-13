import { Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Field, Modal, TitleBlock, useDebounced, useToast } from "../components/ui";
import { api, timeAgo, type Experience, type ExperienceIn } from "../lib/api";

const EMPTY: ExperienceIn = { company: "", role: "", author: "", tags: "", experience: "", website: "" };
const TEMPLATE = "Rounds: \nQuestions asked: \nWhat I'd prepare next time: ";

export function Exchange() {
  const toast = useToast();
  const [items, setItems] = useState<Experience[]>([]);
  const [total, setTotal] = useState(0);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const dq = useDebounced(q);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ExperienceIn>({ ...EMPTY, experience: TEMPLATE });
  const [busy, setBusy] = useState(false);
  const [formErr, setFormErr] = useState("");

  const fetchPage = (offset: number) =>
    api
      .experiences(dq, offset)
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
      const created = await api.addExperience(form);
      setItems((xs) => [created, ...xs]);
      setTotal((t) => t + 1);
      setForm({ ...EMPTY, experience: TEMPLATE });
      setOpen(false);
      toast("Thanks for sharing. It's live for everyone.");
    } catch (er) {
      setFormErr((er as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const len = form.experience.trim().length;

  return (
    <main className="mx-auto max-w-[1000px] px-4 py-10 sm:px-6">
      <TitleBlock
        title="Campus Exchange"
        purpose="Placement and internship experiences from students: the rounds, the questions, and what to prepare. Read before your interview, write after it."
        facts={state === "ok" ? [{ k: "Experiences", v: total }] : undefined}
        actions={
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> Share yours
          </button>
        }
      />
      <label className="relative mb-6 block">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
        <input className="field py-2.5 pl-10 text-base" placeholder="Search by company, role or topic (e.g. “graphs”, “DBMS”)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search experiences" />
      </label>

      {state === "loading" && <div className="space-y-4">{[0, 1, 2].map((i) => <div key={i} className="panel h-40 animate-pulse" />)}</div>}
      {state === "error" && (
        <div className="panel p-6 text-muted">
          Couldn't load experiences: {err}{" "}
          <button className="font-semibold text-hi" onClick={() => (setState("loading"), fetchPage(0))}>
            Try again
          </button>
        </div>
      )}
      {state === "ok" && items.length === 0 && (
        <div className="panel p-8 text-center">
          <p className="text-lg font-semibold">{dq ? `No experiences mention “${dq}” yet.` : "No experiences yet."}</p>
          <p className="mt-1 text-muted">Had an interview recently? Your write-up will help the next batch.</p>
          <button className="btn-primary mt-4" onClick={() => setOpen(true)}>
            Share an experience
          </button>
        </div>
      )}

      <div className="space-y-4">
        {items.map((x) => (
          <Card key={x.id} x={x} />
        ))}
      </div>
      {state === "ok" && items.length < total && (
        <button className="btn-ghost mt-5" onClick={() => fetchPage(items.length)}>
          Load more
        </button>
      )}

      <Modal title="Share an interview experience" open={open} onClose={() => setOpen(false)} wide>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Company">
            <input className="field" required minLength={2} maxLength={80} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </Field>
          <Field label="Role">
            <input className="field" required minLength={2} maxLength={80} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="SDE Intern" />
          </Field>
          <Field label="Your name" hint="optional, leave blank to post anonymously">
            <input className="field" maxLength={60} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          </Field>
          <Field label="Tags" hint="comma separated">
            <input className="field" maxLength={200} value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="on-campus, DSA, DBMS" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Your experience" hint={`${len} / 8000, at least 30`} error={formErr}>
              <textarea className="field min-h-56" required minLength={30} maxLength={8000} value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
            </Field>
          </div>
          <input className="hidden" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} aria-hidden="true" />
          <p className="text-sm text-faint sm:col-span-2">Posts are public. Don't include personal contact details or confidential test content.</p>
          <button className="btn-primary sm:col-span-2" disabled={busy || len < 30}>
            {busy ? "Posting…" : "Post experience"}
          </button>
        </form>
      </Modal>
    </main>
  );
}

function Card({ x }: { x: Experience }) {
  const [more, setMore] = useState(false);
  const long = x.experience.length > 420;
  const tags = x.tags.split(",").map((t) => t.trim()).filter(Boolean);
  return (
    <article className="panel p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-sans text-xl font-semibold">
          {x.company} <span className="font-normal text-sky">{x.role}</span>
        </h2>
        <span className="text-sm text-faint">
          {x.author || "Anonymous"}, {timeAgo(x.created_at)}
        </span>
      </header>
      <p className="mt-3 whitespace-pre-line text-[15.5px] leading-relaxed text-chalk/90">{long && !more ? `${x.experience.slice(0, 420).trimEnd()}…` : x.experience}</p>
      {long && (
        <button className="mt-1 text-sm font-semibold text-hi hover:underline" onClick={() => setMore(!more)}>
          {more ? "Show less" : "Read the full experience"}
        </button>
      )}
      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
