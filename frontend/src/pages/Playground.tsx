import { Loader2, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAssistantBinding } from "../components/Assistant";
import { Editor, langOf } from "../components/Editor";
import { TitleBlock } from "../components/ui";
import { api, fromB64, type ExecResult } from "../lib/api";
import { RUN_LANGS, type RunLang } from "../lib/langs";
import { load, save } from "../lib/storage";
import type { Lang } from "../lib/vault";

type Saved = Record<string, { code: string; stdin: string }>;
const KEY = "bitstruq.playground.v2";

// Judge0 status ids → how we show them
const VERDICT: Record<number, { label: string; tone: string }> = {
  3: { label: "Ran successfully", tone: "text-mint" },
  5: { label: "Time limit exceeded", tone: "text-coral" },
  6: { label: "Compilation error", tone: "text-coral" },
};

export function Playground() {
  const location = useLocation() as { state?: { lang?: Lang; code?: string; stdin?: string } };
  const incoming = location.state;
  const [saved, setSaved] = useState<Saved>(() => load(KEY, {}));
  const [lang, setLang] = useState<RunLang>(() => RUN_LANGS.find((l) => l.label === (incoming?.lang ?? load("bitstruq.playground.lang", "Python"))) ?? RUN_LANGS[0]);
  const [code, setCode] = useState(() => incoming?.code ?? saved[lang.label]?.code ?? lang.hello);
  const [stdin, setStdin] = useState(() => incoming?.stdin ?? saved[lang.label]?.stdin ?? "Aman");
  const [result, setResult] = useState<ExecResult | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const next = { ...saved, [lang.label]: { code, stdin } };
    save(KEY, next);
    save("bitstruq.playground.lang", lang.label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, stdin, lang]);

  const switchTo = (l: RunLang) => {
    const next = { ...saved, [lang.label]: { code, stdin } };
    setSaved(next);
    setLang(l);
    setCode(next[l.label]?.code ?? l.hello);
    setStdin(next[l.label]?.stdin ?? "");
    setResult(null);
    setError("");
  };

  const run = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setError("");
    setResult(null);
    try {
      setResult(await api.execute(lang.id, code, stdin));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRunning(false);
    }
  }, [running, lang, code, stdin]);

  useAssistantBinding({
    context: "Programming",
    getCode: () => `Language: ${lang.name}\n${code}${stdin ? `\n\nInput:\n${stdin}` : ""}${result ? `\n\nOutput:\n${fromB64(result.compile_output) || fromB64(result.stderr) || fromB64(result.stdout)}` : ""}`,
    applyCode: setCode,
  });

  const status = result?.status;
  const verdict = status ? (VERDICT[status.id] ?? { label: status.description, tone: status.id >= 7 ? "text-coral" : "text-chalk" }) : null;
  const compile = fromB64(result?.compile_output);
  const stdout = fromB64(result?.stdout);
  const stderr = fromB64(result?.stderr);

  return (
    <main className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
      <TitleBlock
        title="Code Playground"
        purpose="Write a program, give it input, and run it on Wandbox, a free sandboxed compiler service. Your code is kept on this device, per language."
        facts={[
          { k: "Language", v: lang.name },
          { k: "Time limit", v: "25 s per run" },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="panel min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-3 py-2">
            <div className="flex gap-1" role="tablist" aria-label="Language">
              {RUN_LANGS.map((l) => (
                <button key={l.id} role="tab" aria-selected={l.id === lang.id} className="tab" onClick={() => switchTo(l)}>
                  {l.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost py-1.5 text-sm" onClick={() => setCode(lang.hello)} title="Replace with the starter program">
                <RotateCcw size={15} /> Starter
              </button>
              <button className="btn-primary py-1.5" onClick={run} disabled={running}>
                {running ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />} {running ? "Running" : "Run"}
                <span className="kbd border-bp-ink/30 bg-transparent text-bp-ink/70">Ctrl ↵</span>
              </button>
            </div>
          </div>
          <div className="bg-bp-ink/60">
            <Editor value={code} onChange={setCode} lang={langOf(lang.label)} onRun={run} minHeight="460px" maxHeight="640px" label={`${lang.name} editor`} />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <section className="panel p-4">
            <label htmlFor="stdin" className="mb-2 block font-semibold">
              Input <span className="text-sm font-normal text-faint">(stdin)</span>
            </label>
            <textarea id="stdin" className="field min-h-28 font-mono text-[14px]" value={stdin} onChange={(e) => setStdin(e.target.value)} spellCheck={false} />
          </section>
          <section className="panel flex flex-1 flex-col p-4" aria-live="polite">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-sans text-base font-semibold">Output</h2>
              {verdict && (
                <div className="flex items-center gap-3 text-sm">
                  <span className={`font-semibold ${verdict.tone}`}>{verdict.label}</span>
                  {result?.time && <span className="text-faint">{Math.round(Number(result.time) * 1000)} ms</span>}
                  {result?.memory ? <span className="text-faint">{(result.memory / 1024).toFixed(1)} MB</span> : null}
                </div>
              )}
            </div>
            <div className="well min-h-64 flex-1 overflow-auto p-4 font-mono text-[13.5px] leading-relaxed">
              {running && (
                <span className="text-muted">
                  Compiling and running…
                  <span className="mt-1 block text-faint">The free runner usually takes 3 to 15 s{lang.label === "Java" ? ", and Java up to 25 s" : ""}.</span>
                </span>
              )}
              {!running && error && <span className="text-coral">{error}</span>}
              {!running && !error && !result && <span className="text-faint">Press Run (or Ctrl + Enter) to see the output.</span>}
              {!running && result && (
                <>
                  {compile && <pre className="whitespace-pre-wrap text-coral">{compile}</pre>}
                  {stdout && <pre className="whitespace-pre-wrap text-chalk">{stdout}</pre>}
                  {stderr && <pre className="mt-2 whitespace-pre-wrap text-coral">{stderr}</pre>}
                  {!compile && !stdout && !stderr && <span className="text-faint">The program printed nothing.</span>}
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
