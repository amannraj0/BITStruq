export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  let res: Response;
  try {
    res = await fetch(path, {
      ...rest,
      headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...rest.headers },
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { detail?: string }).detail ?? `Request failed (${res.status})`);
  return data as T;
}

export type Page<T> = { items: T[]; total: number; limit: number; offset: number };
export type Snippet = { id: number; title: string; language: string; complexity: string; code: string; notes: string; created_at: string };
export type SnippetIn = Omit<Snippet, "id" | "created_at">;
export type Experience = { id: number; company: string; role: string; author: string; tags: string; experience: string; created_at: string };
export type ExperienceIn = Omit<Experience, "id" | "created_at"> & { website?: string };
export type Feedback = { id: number; kind: "feedback" | "contact"; name: string; message: string; created_at: string };
export type Health = { status: string; version: string; database: string; database_ok: boolean; ai: boolean; runner: boolean };
export type ExecResult = {
  status?: { id: number; description: string };
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | null;
};
export type AiContext = "SQL" | "Algorithms" | "Programming" | "General";

const qs = (params: Record<string, string | number>) => new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();

export const api = {
  health: () => request<Health>("/api/health"),
  snippets: (q = "", offset = 0, limit = 12) => request<Page<Snippet>>(`/api/snippets?${qs({ q, offset, limit })}`),
  addSnippet: (body: SnippetIn) => request<Snippet>("/api/snippets", { method: "POST", json: body }),
  experiences: (q = "", offset = 0, limit = 10) => request<Page<Experience>>(`/api/experiences?${qs({ q, offset, limit })}`),
  addExperience: (body: ExperienceIn) => request<Experience>("/api/experiences", { method: "POST", json: body }),
  feedback: (body: { kind: "feedback" | "contact"; name: string; message: string; website?: string }) =>
    request<{ ok: true }>("/api/feedback", { method: "POST", json: body }),
  inbox: (token: string, offset = 0) => request<Page<Feedback>>(`/api/feedback?${qs({ offset, limit: 50 })}`, { headers: { Authorization: `Bearer ${token}` } }),
  ask: (prompt: string, context: AiContext, code?: string) => request<{ text: string; model: string }>("/api/ai", { method: "POST", json: { prompt, context, code } }),
  execute: (language_id: number, source: string, stdin: string) =>
    request<ExecResult>("/api/execute", { method: "POST", json: { language_id, source_code: toB64(source), stdin: toB64(stdin) } }),
};

/** UTF-8 safe base64 (Judge0 wants base64 so any source text survives the trip). */
export function toB64(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

export function fromB64(s?: string | null): string {
  if (!s) return "";
  try {
    const bin = atob(s.replace(/\s/g, ""));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return s;
  }
}

export function timeAgo(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const units: [number, string][] = [[60, "minute"], [3600, "hour"], [86400, "day"], [2592000, "month"], [31536000, "year"]];
  let pick = units[0];
  for (const u of units) if (s >= u[0]) pick = u;
  const n = Math.floor(s / pick[0]);
  return `${n} ${pick[1]}${n === 1 ? "" : "s"} ago`;
}
