import alasql from "alasql";
import { load, save } from "./storage";

export type ResultSet = { kind: "rows"; rows: Record<string, unknown>[]; columns: string[] } | { kind: "count"; affected: number } | { kind: "ok" };
export type SqlRun = { results: ResultSet[]; ms: number };

const LOG_KEY = "bitstruq.sql.log.v2";
const DB = "bitstruq";
const MUTATING = /^\s*(create|insert|update|delete|drop|alter)\b/i;

/** Split on semicolons that are not inside quotes. */
export function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quote: string | null = null;
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (quote) {
      cur += c;
      if (c === quote) quote = null;
    } else if (c === "'" || c === '"' || c === "`") {
      quote = c;
      cur += c;
    } else if (c === "-" && sql[i + 1] === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      cur += "\n";
    } else if (c === ";") {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function toResult(value: unknown): ResultSet {
  if (Array.isArray(value)) {
    const rows = value.filter((r) => r && typeof r === "object" && !Array.isArray(r)) as Record<string, unknown>[];
    const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))];
    return { kind: "rows", rows, columns };
  }
  if (typeof value === "number") return { kind: "count", affected: value };
  return { kind: "ok" };
}

let ready = false;

/** Rebuild the user's database from the log of statements that changed it (kept in localStorage). */
export function init(): void {
  if (ready) return;
  alasql(`CREATE DATABASE IF NOT EXISTS ${DB}; USE ${DB};`);
  for (const stmt of load<string[]>(LOG_KEY, [])) {
    try {
      alasql(stmt);
    } catch {
      /* a statement that fails on replay is skipped */
    }
  }
  ready = true;
}

export function run(sql: string): SqlRun {
  init();
  const t0 = performance.now();
  const results: ResultSet[] = [];
  const log = load<string[]>(LOG_KEY, []);
  for (const stmt of splitStatements(sql)) {
    results.push(toResult(alasql(stmt)));
    if (MUTATING.test(stmt)) log.push(stmt);
  }
  save(LOG_KEY, log.slice(-500));
  return { results, ms: performance.now() - t0 };
}

export function reset(): void {
  alasql(`DROP DATABASE IF EXISTS ${DB}; CREATE DATABASE ${DB}; USE ${DB};`);
  save(LOG_KEY, []);
  ready = true;
}

export type TableInfo = { name: string; columns: { name: string; type: string }[]; rows: number };

export function schema(): TableInfo[] {
  init();
  const tables = (alasql as unknown as { databases: Record<string, { tables: Record<string, { columns?: { columnid: string; dbtypeid?: string }[]; data: unknown[] }> }> }).databases[DB]?.tables ?? {};
  return Object.entries(tables)
    .map(([name, t]) => ({ name, columns: (t.columns ?? []).map((c) => ({ name: c.columnid, type: (c.dbtypeid ?? "").toLowerCase() })), rows: t.data.length }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
