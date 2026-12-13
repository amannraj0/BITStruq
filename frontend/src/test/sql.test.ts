import alasql from "alasql";
import { describe, expect, it } from "vitest";
import { COLLEGE, EXERCISES, sameResult } from "../lib/datasets";
import { splitStatements, toResult } from "../lib/sql";

describe("splitStatements", () => {
  it("splits on semicolons outside quotes and drops comments", () => {
    expect(splitStatements("SELECT ';' AS x; -- note; here\nSELECT 2;")).toEqual(["SELECT ';' AS x", "SELECT 2"]);
  });
});

describe("toResult", () => {
  it("recognises rows, counts and plain success", () => {
    expect(toResult([{ a: 1 }, { a: 2, b: 3 }])).toEqual({ kind: "rows", rows: [{ a: 1 }, { a: 2, b: 3 }], columns: ["a", "b"] });
    expect(toResult(3)).toEqual({ kind: "count", affected: 3 });
    expect(toResult(undefined)).toEqual({ kind: "ok" });
  });
});

describe("practice exercises", () => {
  alasql("CREATE DATABASE IF NOT EXISTS t; USE t;");
  for (const stmt of splitStatements(COLLEGE)) alasql(stmt);
  it.each(EXERCISES)("$id reference solution runs and returns rows", (ex) => {
    const rows = alasql(ex.solution) as Record<string, unknown>[];
    expect(rows.length).toBeGreaterThan(0);
    expect(sameResult(rows, rows, ex.ordered)).toBe(true);
  });
  it("known answers", () => {
    expect(alasql(EXERCISES[3].solution)).toEqual([{ name: "Vikram" }, { name: "Karan" }]);
    expect(alasql(EXERCISES[7].solution)).toEqual([{ second_highest: 9.1 }]);
    expect(alasql(EXERCISES[5].solution)).toEqual([{ course_code: "CS201", enrolled: 5 }, { course_code: "MA201", enrolled: 4 }]);
  });
  it("checker ignores column names and (when allowed) row order", () => {
    expect(sameResult([{ a: 1 }, { a: 2 }], [{ b: 2 }, { b: 1 }], false)).toBe(true);
    expect(sameResult([{ a: 1 }, { a: 2 }], [{ b: 2 }, { b: 1 }], true)).toBe(false);
  });
});
