<div align="center">

<img src="docs/img/banner.png" alt="BITStruq: SQL, DSA and code practice in one workspace" width="100%">

**A study workspace for engineering students: practise SQL with auto-checked questions, revise PPS and DSA with tested programs in four languages, compile and run code, ask an AI tutor, and read placement experiences.**

[![Live site](https://img.shields.io/badge/live_site-open-ffd447?style=for-the-badge&labelColor=0e1f45)](https://bit-struq.vercel.app)
[![CI](https://img.shields.io/github/actions/workflow/status/amannraj0/BITStruq/ci.yml?branch=main&label=CI&style=for-the-badge&labelColor=0e1f45)](https://github.com/amannraj0/BITStruq/actions/workflows/ci.yml)
[![Vault programs](https://img.shields.io/badge/vault-80%2F80_programs_pass-4fd6a0?style=for-the-badge&labelColor=0e1f45)](tools/check_vault.py)
[![License: MIT](https://img.shields.io/badge/license-MIT-79c0ff?style=for-the-badge&labelColor=0e1f45)](LICENSE)

[**Open the live site**](https://bit-struq.vercel.app) · [API docs](https://bit-struq.vercel.app/api/docs) · [How it is built](#-how-it-is-built) · [For interviewers](#-for-interviewers)

</div>

---

## 🔎 Overview

Students preparing for exams and placements jump between many tools. They need somewhere to run SQL, notes for each syllabus topic, a compiler, a chatbot, and a WhatsApp group where seniors share interview questions. **BITStruq puts these in one place.** It started as a single HTML page for BIT Mesra's PPS and DSA courses. Version 2 is a rebuild with tested content, a proper API and a production deployment.

| Tool | What you can do |
|---|---|
| **SQL Sandbox** | Write SQL and run it **in your browser** (no server, works offline). Load a sample college database, then answer **8 practice questions**. When you run your query, it is checked automatically against the expected rows. |
| **Algo Vault** | **20 syllabus topics** (PPS and DSA modules I to V). Each one has a short explanation, key points, time and space cost, and a **complete program in C, C++, Python and Java**. All **80 programs are compiled and run in CI**, and each must print exactly its documented output. |
| **Code Playground** | Write a program, give it input, and run it in a sandbox (GCC 13, OpenJDK 22, CPython 3.12) through [Wandbox](https://wandbox.org), a free public compiler service. Judge0 is supported as an alternative backend. Any Vault program opens here with one click. |
| **Campus Exchange** | Read and share placement and internship experiences: rounds, questions, and what to prepare. Searchable by company, role or topic. |
| **Study assistant** | Gemini 2.5 Flash, one shortcut away (`Ctrl + I`). It knows which tool you're in and can read your editor, so you can ask *"why doesn't this work?"*. Its code answers can be inserted straight into the editor. |

<div align="center"><img src="docs/img/sql-practice.gif" alt="Loading the sample database, answering a practice question, and getting it checked" width="92%"><br><sub>SQL Sandbox: load the sample database, pick a question, write the query, press Ctrl + Enter, and it's checked.</sub></div>

## 📸 Screens

| | |
|---|---|
| <img src="docs/img/home.png" alt="Home page with an animated binary search tree"> | <img src="docs/img/sql.png" alt="SQL Sandbox with a practice question marked correct"> |
| **Home:** the hero inserts keys into a binary search tree, then an inorder walk reads them back sorted. | **SQL Sandbox:** schema browser, practice questions, the result table and timing. Extra columns are allowed when checking an answer. |
| <img src="docs/img/vault.png" alt="Algo Vault topic page with code tabs"> | <img src="docs/img/playground.png" alt="Playground running the BST program"> |
| **Algo Vault:** notes, cost, code in 4 languages, input and expected output. | **Playground:** the Vault's BST program running, with the judge's verdict. |

## 🏗 How it is built

<img src="docs/img/arch.png" alt="Architecture: browser app, Vercel serverless FastAPI function, Neon Postgres, Gemini and the code runner" width="100%">

```
Browser (React 19 + TypeScript)                 Vercel  ──────────────────────────────────────────────
  SQL Sandbox  → AlaSQL, in the browser          static site   frontend/dist (Vite build)
  Algo Vault   → programs bundled at build       /api/*        api/index.py → FastAPI (backend/app)
  Playground ─┐                                                    ├─ /api/snippets, /api/experiences ──► Neon Postgres
  Exchange   ─┼──── fetch("/api/…") same origin ───────────────────├─ /api/ai ─────────────────────────► Gemini 2.5 Flash
  Assistant  ─┘                                                    ├─ /api/execute ────────────────────► Wandbox (or Judge0)
                                                                   └─ /api/feedback, /api/health
```

- **One project, one domain.** The site and the API deploy together to Vercel, and `vercel.json` routes `/api/*` to a Python serverless function. The browser never needs CORS, and API keys never leave the server.
- **Serverless-safe database access.** Each request opens a short-lived connection to Neon's **pooled** endpoint (PgBouncer). A frozen function would hold a dead socket in a long-lived pool. Prepared statements are disabled because PgBouncer's transaction mode doesn't support them. The schema is idempotent (`CREATE TABLE IF NOT EXISTS`) and is created on the first request.
- **Region.** The function runs in Singapore (`sin1`), next to the Neon database and close to students in India.
- **Storage behind an interface.** `PostgresStore` and `MemoryStore` implement the same `Store` protocol. Tests and local runs without a database use the in-memory one, and CI also runs the store against a real Postgres.

### What changed from v1

| v1 (single HTML file) | v2 |
|---|---|
| React compiled **in the browser** by Babel on every visit; development builds of React | Vite production build, code-split. The editor and SQL engine load only on the pages that use them |
| Backend on a free Render server that sleeps (≈50 s cold start); Supabase project that pauses | Vercel function + Neon; no sleeping server |
| Gemini key sent in the request **URL** (ends up in logs) | Key sent in a header; prompt built server-side; readable errors for quota and timeouts |
| Judge0 polled in an **unbounded `while True`** loop (and Judge0 has since dropped its free plan) | Runner behind one interface: Wandbox by default (free, no key), Judge0 optional; 25 s deadline, language allow-list, size limits |
| `allow_origins=["*"]` with credentials | Same-origin in production; explicit dev origins only |
| Unhandled DB errors → 500 **without** CORS headers, so the browser saw "Failed to fetch" | Every error is JSON with a message and a request id |
| Admin panel protected by a password written in the page source (`"bitstruq"`) | Feedback stored server-side; inbox needs a bearer token from an env var, compared in constant time |
| Snippet fragments (e.g. BFS in C was a comment) | 80 complete programs, compiled with `-Wall -Werror` and run in CI |
| No tests, no CI | API, unit, vault and end-to-end tests + CodeQL on every push |

## 🧪 Quality and testing

| Check | What it proves | Where |
|---|---|---|
| **API tests** (23) | Pagination, search, validation messages, input cleaning, honeypot, rate limits, admin auth, Gemini key in a header (not the URL), and both runners: Wandbox result mapping (success, compile error, runtime error, timeout, retry when busy, Java `public class` adaptation) and Judge0 polling with its deadline. One test runs against **real Postgres** (a service container in CI). | `backend/tests/` |
| **Unit tests** (17) | SQL statement splitting, result normalisation, the practice-answer checker (column names ignored, extra columns allowed, rows can't be mixed up), base64 round-trip of Unicode code, AI answer parsing. Each practice question's reference solution runs on the sample data. | `frontend/src/test/` |
| **Vault check** | All 20 topics × 4 languages are compiled (`gcc/g++ -Wall -Werror`, `javac`) and run with their input, and the output must match `expected.txt` byte for byte. | `tools/check_vault.py` |
| **End-to-end** (Playwright) | A real browser covers the main flows: load the database, solve a question, open a Vault program in the Playground, post and search an experience, send feedback, open the assistant, see the 404 page. Any uncaught page error fails the run. | `tools/e2e.py` |
| **CodeQL** | Static security analysis of the Python and TypeScript code. | `.github/workflows/codeql.yml` |

The end-to-end test found two real bugs during the rebuild:
- `Ctrl + Enter` was inserting a newline, because CodeMirror's default keymap took the shortcut first. The fix gives the Run shortcut the highest precedence.
- The page crashed when the assistant scrolled to a new message: newer Chrome versions return a Promise from `scrollIntoView`, and React treated it as an effect clean-up.

## 🔐 Security and abuse protection

- **Secrets** (`GEMINI_API_KEY`, `JUDGE0_API_KEY`, `DATABASE_URL`, `ADMIN_TOKEN`) exist only as Vercel environment variables. `.env` files are git-ignored.
- **Input validation:** every field has a length limit, control characters are stripped, the snippet language must be one of 5 values, and runner language ids are on an allow-list.
- **Rate limits per IP:** AI 12/min, code runs 20/min, writes 6/min. The 429 response includes `Retry-After`.
- **Bots:** public forms have a hidden honeypot field; the API rejects any submission that fills it in.
- **SQL injection:** all queries are parameterised. Table and column names come from a fixed map, never from input.
- **XSS:** the assistant's answers are rendered by a small Markdown subset written to never inject HTML.
- **Headers:** Content-Security-Policy, `X-Frame-Options: DENY`, `nosniff`, a referrer policy, and immutable caching for hashed assets. `'unsafe-eval'` is allowed only because AlaSQL compiles queries into JavaScript functions.

## ▶️ Run it yourself

```bash
git clone https://github.com/amannraj0/BITStruq && cd BITStruq

# API (no keys needed: without DATABASE_URL it uses an in-memory store)
python -m venv .venv && source .venv/bin/activate
pip install -r backend/requirements-dev.txt
cd backend && uvicorn main:app --reload        # http://127.0.0.1:8000/api/docs

# Website (proxies /api to :8000)
cd frontend && npm ci && npm run dev           # http://localhost:5173
```

- **With Postgres:** `docker compose up` starts Postgres and the API.
- **Keys:** copy `backend/.env.example` to `backend/.env` and add a Gemini key to enable the assistant. The runner uses Wandbox and needs no key (set `RUNNER=judge0` and `JUDGE0_API_KEY` to use Judge0 instead).

**Tests:**

```bash
cd backend && pytest -q && ruff check .                        # API
cd frontend && npm test && npm run build                       # website
python tools/check_vault.py                                    # 80 programs (needs gcc, g++, javac)
BASE=http://localhost:4173 python tools/e2e.py                 # after `npm run preview` + API running
```

**Deploy** (Vercel + Neon):
1. Create a Neon project and copy the **pooled** connection string.
2. Import this repo into Vercel. `vercel.json` already defines the build, the function and the routes.
3. Set the environment variables `DATABASE_URL` and `GEMINI_API_KEY`, and optionally `ADMIN_TOKEN`.

## 📁 Repository map

```
api/index.py              Vercel entry point → backend app
backend/
  app/main.py             FastAPI app: middleware (request id, timing, JSON errors), health
  app/routers/            content.py (snippets, experiences, feedback) · tools.py (AI, execute)
  app/services/           gemini.py · wandbox.py (default runner) · judge0.py (optional)
  app/repositories.py     Store protocol: PostgresStore (Neon) and MemoryStore
  app/schemas.py          Pydantic models with limits and input cleaning
  app/ratelimit.py        sliding-window limiter per IP
  app/schema.sql          idempotent schema
  tests/                  pytest (+ real Postgres test)
frontend/
  src/pages/              Home, Sql, Vault, Playground, Exchange, Admin
  src/components/         Editor (CodeMirror 6 + theme), Assistant drawer, Shell, BstHero, ui
  src/lib/                api client, sql (AlaSQL wrapper), datasets + checker, vault loader
  src/vault/              topics.json + programs/<topic>/{main.c,main.cpp,main.py,Main.java,input.txt,expected.txt}
tools/                    check_vault.py · e2e.py
vercel.json               build, function, routes, security headers, region
```

## 🎤 For interviewers

<details><summary><b>What is it, in one minute?</b></summary>

BITStruq is a study workspace for engineering students. It has a SQL sandbox that runs entirely in the browser, with practice questions that are checked automatically. It has a syllabus vault where every one of 80 programs is compiled and run in CI. It also has a code runner (Wandbox, with Judge0 as an alternative), an AI tutor that can read the student's editor, and a board for placement experiences. The site is React + TypeScript; the API is FastAPI deployed as a Vercel serverless function in front of Neon Postgres.
</details>

<details><summary><b>Why run SQL in the browser instead of on the server?</b></summary>

Students run arbitrary DDL. Running it in the browser with AlaSQL means:
- there is zero server cost and no risk of one student breaking a shared database;
- it works offline;
- each student's tables persist on their own device: the app replays the log of changing statements from localStorage when the page loads.

The trade-off is dialect. AlaSQL is close to standard SQL but not identical to MySQL or Postgres, so the practice questions only use portable SQL.
</details>

<details><summary><b>How does the answer checker decide a query is correct?</b></summary>

It runs the reference solution and compares results by values, not column names. Every expected column must equal some column of the student's result, so extra columns and different aliases are fine. Row order matters only when the question asks for an order. Without required ordering, whole rows are compared after projecting onto the matched columns, so values can't be mixed up across rows. Unit tests cover these cases.
</details>

<details><summary><b>Why short-lived DB connections instead of a pool?</b></summary>

On serverless platforms a function instance can be frozen between requests, and a pool's open sockets go stale. Neon's pooled endpoint runs PgBouncer, so pooling happens server-side, and each request opens a cheap connection to it. Prepared statements are disabled because PgBouncer's transaction mode can't route them.
</details>

<details><summary><b>How do you stop abuse of the paid APIs?</b></summary>

- Per-IP sliding-window rate limits.
- Input size limits.
- A language allow-list for the runner.
- A 25 s deadline on each run.
- Honeypot fields on public forms.
- Keys only on the server.

One caveat: rate-limit counters are in memory per function instance, so they're approximate on serverless. The next step is a shared store such as Upstash Redis or Vercel KV. That trade-off is deliberate at this scale.
</details>

<details><summary><b>What would you add next?</b></summary>

- Accounts (so snippets and SQL work sync across devices).
- Moderation and upvotes for Campus Exchange.
- More practice questions with difficulty levels.
- Streaming AI responses.
- A shared rate-limit store.
- Visual step-through of the Vault algorithms, like the tree on the home page.
</details>

## 📚 Words to know

| Term | Meaning |
|---|---|
| **API** | The server part the website talks to (`/api/...`) to save data, run code or ask the AI |
| **Serverless function** | Server code that the host (Vercel) starts on demand per request, so there's no always-on server |
| **Postgres / Neon** | A relational database / a hosted Postgres service with a free tier |
| **Connection pooling** | Reusing database connections instead of opening a new one each time; PgBouncer does it for Neon |
| **AlaSQL** | A SQL database written in JavaScript that runs inside the browser |
| **Wandbox / Judge0** | Services that compile and run code safely in a sandbox |
| **Rate limit** | A cap on how many requests one user can make per minute |
| **Honeypot** | A hidden form field that people leave empty but bots fill in, which gives the bot away |
| **CI** | Continuous integration: GitHub runs all the checks automatically on every push |
| **End-to-end test** | A test that drives a real browser through the app like a user would |

## Licence and credits

- **Code:** MIT.
- **Libraries and services:** AlaSQL, CodeMirror, React, FastAPI, Gemini (Google), Wandbox, Judge0 CE.
- **Fonts:** Bricolage Grotesque, Schibsted Grotesk, JetBrains Mono (SIL OFL).

Built by **Aman Raj**, B.Tech CSE, BIT Mesra. [GitHub](https://github.com/amannraj0) · [LinkedIn](https://www.linkedin.com/in/aman-raj-a46aa431b)
