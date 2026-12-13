import topics from "../vault/topics.json";

export type Lang = "C" | "C++" | "Python" | "Java";
export const LANGS: Lang[] = ["C", "C++", "Python", "Java"];
const FILE: Record<Lang, string> = { C: "main.c", "C++": "main.cpp", Python: "main.py", Java: "Main.java" };

export type Topic = {
  id: string;
  module: string;
  title: string;
  summary: string;
  points: string[];
  time: string;
  space: string;
  code: Record<Lang, string>;
  stdin: string;
  expected: Record<Lang, string>;
};

const files = import.meta.glob("../vault/programs/*/*", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const file = (id: string, name: string) => files[`../vault/programs/${id}/${name}`];

export const TOPICS: Topic[] = topics.map((t) => {
  const expected = file(t.id, "expected.txt") ?? "";
  return {
    ...t,
    module: t.module.replace(" · ", " "),
    code: Object.fromEntries(LANGS.map((l) => [l, file(t.id, FILE[l])])) as Record<Lang, string>,
    stdin: file(t.id, "input.txt") ?? "",
    expected: Object.fromEntries(LANGS.map((l) => [l, l === "Python" ? (file(t.id, "expected.py.txt") ?? expected) : expected])) as Record<Lang, string>,
  };
});

export const MODULES = [...new Set(TOPICS.map((t) => t.module))];
