import alasql from "alasql";
import { CheckCircle2, Database, Eye, Lightbulb, Play, RotateCcw, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAssistantBinding } from "../components/Assistant";
import { Editor } from "../components/Editor";
import { TitleBlock, useToast } from "../components/ui";
import { COLLEGE, EXERCISES, STARTER, sameResult, type Exercise } from "../lib/datasets";
import * as db from "../lib/sql";
import { load, save } from "../lib/storage";

const QUERY_KEY = "bitstruq.sql.query";

export function Sql() {
  const toast = useToast();
  const [query, setQuery] = useState(() => load(QUERY_KEY, STARTER));
  const [run, setRun] = useState<db.SqlRun | null>(null);
  const [error, setError] = useState("");
  const [tables, setTables] = useState<db.TableInfo[]>([]);
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [verdict, setVerdict] = useState<"right" | "wrong" | null>(null);

  const refresh = () => setTables(db.schema());
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    save(QUERY_KEY, query);
  }, [query]);

  const execute = useCallback(
    (sql = query) => {
      setError("");
      setVerdict(null);
      try {
        const r = db.run(sql);
        setRun(r);
        refresh();
        if (exercise) {
          const last = [...r.results].reverse().find((x) => x.kind === "rows");
          const expected = alasql(exercise.solution) as Record<string, unknown>[];
          setVerdict(last && last.kind === "rows" && sameResult(last.rows, expected, exercise.ordered) ? "right" : "wrong");
        }
      } catch (e) {
        setRun(null);
        setError((e as Error).message);
      }
    },
    [query, exercise],
  );

  useAssistantBinding({
    context: "SQL",
    getCode: () => `${query}\n\n-- Tables: ${tables.map((t) => `${t.name}(${t.columns.map((c) => c.name).join(", ")})`).join("; ")}`,
    applyCode: (c) => setQuery(c),
    suggestions: exercise ? [`Give me a hint for: ${exercise.prompt}`, "Why is my result different from the expected one?", "Explain GROUP BY vs HAVING"] : undefined,
  });

  const loadCollege = () => {
    db.run(COLLEGE);
    refresh();
    setQuery("SELECT s.name, c.title, e.marks\nFROM enrollments e\nJOIN students s ON s.id = e.student_id\nJOIN courses c ON c.code = e.course_code\nORDER BY e.marks DESC;");
    setRun(null);
    toast("College database loaded: students, courses, enrollments");
  };

  const pick = (ex: Exercise) => {
    if (!tables.some((t) => t.name === "students")) loadCollege();
    setExercise(ex);
    setVerdict(null);
    setQuery(`-- ${ex.prompt}\n`);
  };

  return (
    <main className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
      <TitleBlock
        title="SQL Sandbox"
        purpose="A SQL engine (AlaSQL) running entirely in your browser. Tables you create are saved on this device and rebuilt on your next visit."
        facts={[
          { k: "Tables", v: tables.length },
          { k: "Engine", v: "AlaSQL" },
        ]}
        actions={
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={loadCollege}>
              <Database size={16} /> Load college database
            </button>
            <button
              className="btn-ghost"
              onClick={() => {
                db.reset();
                refresh();
                setRun(null);
                setExercise(null);
                toast("All tables deleted");
              }}
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          {exercise && (
            <div className={`panel flex items-start gap-3 p-4 ${verdict === "right" ? "border-mint/50" : verdict === "wrong" ? "border-coral/50" : ""}`}>
              {verdict === "right" ? <CheckCircle2 className="mt-0.5 shrink-0 text-mint" /> : verdict === "wrong" ? <XCircle className="mt-0.5 shrink-0 text-coral" /> : <Lightbulb className="mt-0.5 shrink-0 text-hi" />}
              <div className="flex-1">
                <p className="font-semibold">{exercise.prompt}</p>
                <p className="mt-1 text-sm text-muted">
                  {verdict === "right" ? "Correct. Your result matches the expected rows." : verdict === "wrong" ? "Not quite: your last result set doesn't match the expected rows." : `Hint: ${exercise.hint}`}
                </p>
              </div>
              <button className="text-sm text-faint hover:text-chalk" onClick={() => setQuery(`-- ${exercise.prompt}\n${exercise.solution}`)}>
                <Eye size={15} className="mr-1 inline" />
                Solution
              </button>
            </div>
          )}

          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <span className="text-sm text-muted">
                Separate statements with <code className="font-mono text-chalk">;</code>
              </span>
              <button className="btn-primary py-1.5" onClick={() => execute()}>
                <Play size={15} /> Run <span className="kbd border-bp-ink/30 bg-transparent text-bp-ink/70">Ctrl ↵</span>
              </button>
            </div>
            <div className="bg-bp-ink/60">
              <Editor value={query} onChange={setQuery} lang="sql" onRun={() => execute()} minHeight="240px" label="SQL editor" />
            </div>
          </div>

          <Results run={run} error={error} />
        </div>

        <aside className="space-y-4">
          <section className="panel p-4">
            <h2 className="mb-3 text-lg font-bold">Schema</h2>
            {tables.length === 0 ? (
              <p className="text-sm text-muted">No tables yet. Load the college database to start practising.</p>
            ) : (
              <ul className="space-y-3">
                {tables.map((t) => (
                  <li key={t.name}>
                    <button className="font-mono text-[15px] font-semibold text-hi hover:underline" onClick={() => setQuery(`SELECT * FROM ${t.name};`)}>
                      {t.name}
                    </button>
                    <span className="ml-2 text-xs text-faint">{t.rows} rows</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {t.columns.map((c) => (
                        <span key={c.name} className="tag font-mono text-[12px]">
                          {c.name}
                          {c.type && <span className="text-faint">{c.type}</span>}
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel p-4">
            <h2 className="text-lg font-bold">Practice questions</h2>
            <p className="mb-3 text-sm text-muted">On the college database. Your answer is checked against the expected rows when you run it.</p>
            <ol className="space-y-1">
              {EXERCISES.map((ex, i) => (
                <li key={ex.id}>
                  <button
                    onClick={() => pick(ex)}
                    className={`flex w-full gap-2 rounded-md px-2 py-1.5 text-left text-[14px] transition-colors ${exercise?.id === ex.id ? "bg-hi/15 text-chalk" : "text-muted hover:bg-white/5 hover:text-chalk"}`}
                  >
                    <span className="font-mono text-faint">{i + 1}.</span>
                    {ex.prompt}
                  </button>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </main>
  );
}

function Results({ run, error }: { run: db.SqlRun | null; error: string }) {
  if (error)
    return (
      <div className="panel border-coral/40 p-4" role="alert">
        <div className="mb-1 font-semibold text-coral">Query failed</div>
        <pre className="whitespace-pre-wrap font-mono text-sm text-chalk/90">{error}</pre>
      </div>
    );
  if (!run)
    return <div className="panel grid min-h-40 place-items-center p-6 text-center text-muted">Run a query to see results here.</div>;
  return (
    <div className="space-y-4">
      {run.results.map((r, i) => (
        <div key={i} className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-2 text-sm">
            <span className="font-semibold">
              {r.kind === "rows" ? `${r.rows.length} row${r.rows.length === 1 ? "" : "s"}` : r.kind === "count" ? `${r.affected} row${r.affected === 1 ? "" : "s"} affected` : "Done"}
            </span>
            {i === run.results.length - 1 && <span className="text-faint">{run.ms.toFixed(1)} ms</span>}
          </div>
          {r.kind === "rows" && r.rows.length > 0 && (
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full text-left text-[14px]">
                <thead className="sticky top-0 bg-bp-deep">
                  <tr>
                    {r.columns.map((c) => (
                      <th key={c} className="border-b border-line px-4 py-2 font-mono font-semibold text-sky">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.rows.slice(0, 500).map((row, j) => (
                    <tr key={j} className="border-b border-line/60 last:border-0 hover:bg-white/[0.03]">
                      {r.columns.map((c) => (
                        <td key={c} className={`px-4 py-2 font-mono ${typeof row[c] === "number" ? "text-hi" : row[c] == null ? "text-faint" : "text-chalk"}`}>
                          {row[c] == null ? "NULL" : String(row[c])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
