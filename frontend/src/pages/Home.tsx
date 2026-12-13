import { ArrowRight, Braces, Database, MessagesSquare, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BstHero } from "../components/BstHero";
import { api, type Health } from "../lib/api";
import { TOPICS } from "../lib/vault";

const TOOLS = [
  {
    to: "/sql",
    icon: Database,
    name: "SQL Sandbox",
    what: "A real SQL engine running in your browser. Load a sample college database and practise joins, GROUP BY and subqueries. Your tables stay between visits.",
    fact: "Runs offline, nothing to install",
    preview: "SELECT name, cgpa\nFROM students\nWHERE branch = 'CSE'\nORDER BY cgpa DESC;",
  },
  {
    to: "/vault",
    icon: Braces,
    name: "Algo Vault",
    what: "The PPS and DSA syllabus as short notes plus complete programs in C, C++, Python and Java. Open any of them in the playground and run it.",
    fact: `${TOPICS.length} topics, ${TOPICS.length * 4} programs tested in CI`,
    preview: "int mid = lo + (hi - lo) / 2;\nif (a[mid] < key) lo = mid + 1;\nelse hi = mid - 1;",
  },
  {
    to: "/playground",
    icon: Play,
    name: "Code Playground",
    what: "Write a program, give it input, and compile and run it in a sandbox (GCC 13, OpenJDK 22, CPython 3.12). Errors come back the way the compiler prints them.",
    fact: "C, C++, Python 3, Java",
    preview: "$ gcc main.c && ./a.out < input.txt\nLargest: 12",
  },
  {
    to: "/exchange",
    icon: MessagesSquare,
    name: "Campus Exchange",
    what: "Placement and internship experiences written by students: rounds, questions and what to prepare. Search by company, role or topic.",
    fact: "Searchable, shared with everyone",
    preview: "Online assessment: 2 DSA questions\nTechnical round: graphs, DBMS\nHR: why this company?",
  },
];

export function Home() {
  const [health, setHealth] = useState<Health | null>(null);
  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);
  return (
    <main className="mx-auto max-w-[1320px] px-4 sm:px-6">
      <section className="grid items-center gap-10 pb-16 pt-12 lg:grid-cols-[0.92fr_1.08fr] lg:pt-20">
        <div>
          <h1 className="text-[2.9rem] font-bold leading-[1.02] sm:text-6xl lg:text-[4.4rem]">
            SQL, DSA and code practice in one workspace.
          </h1>
          <p className="mt-6 max-w-[56ch] text-lg text-muted">
            Run SQL in your browser, revise PPS and DSA with programs you can execute, compile code in four languages, and read how seniors got through their placements. Built
            for BIT Mesra students, useful for anyone preparing.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/sql" className="btn-primary px-5 py-2.5 text-base">
              Open the SQL Sandbox
            </Link>
            <Link to="/vault" className="btn-ghost px-5 py-2.5 text-base">
              Browse the Algo Vault
            </Link>
          </div>
          <Status health={health} />
        </div>
        <BstHero />
      </section>

      <section aria-labelledby="tools" className="pb-8">
        <h2 id="tools" className="mb-6 text-3xl font-bold">
          Four tools
        </h2>
        <div className="divide-y divide-line border-y border-line">
          {TOOLS.map((t) => (
            <div key={t.to}>
              <Link to={t.to} className="group grid gap-5 py-7 transition-colors hover:bg-white/[0.02] md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-center md:px-3">
                <div className="flex gap-4">
                  <t.icon className="mt-1 shrink-0 text-hi" size={26} strokeWidth={1.8} />
                  <div>
                    <h3 className="flex items-center gap-2 text-2xl font-bold">
                      {t.name}
                      <ArrowRight size={20} className="text-faint transition-transform group-hover:translate-x-1 group-hover:text-hi" />
                    </h3>
                    <p className="mt-1.5 max-w-[60ch] text-muted">{t.what}</p>
                    <p className="mt-2 text-sm font-semibold text-sky">{t.fact}</p>
                  </div>
                </div>
                <pre className="well hidden overflow-hidden px-4 py-3 font-mono text-[13px] leading-relaxed text-chalk/85 md:block">{t.preview}</pre>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function Status({ health }: { health: Health | null }) {
  const items = [
    { name: "AI assistant", ok: health?.ai },
    { name: "Code runner", ok: health?.runner },
    { name: "Database", ok: health?.database_ok && health.database === "postgres" },
  ];
  return (
    <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted" aria-label="Service status">
      {items.map((s) => (
        <li key={s.name} className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${health === null ? "bg-faint" : s.ok ? "bg-mint" : "bg-coral"}`} />
          {s.name} {health === null ? "" : s.ok ? "online" : "offline"}
        </li>
      ))}
    </ul>
  );
}
