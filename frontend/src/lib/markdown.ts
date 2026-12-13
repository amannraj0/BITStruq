export type Block = { type: "text"; text: string } | { type: "code"; lang: string; code: string };

/** Split an AI answer into prose and fenced code blocks. Unclosed fences (mid-stream) count as code. */
export function splitFences(md: string): Block[] {
  const out: Block[] = [];
  const re = /```([\w+#-]*)[^\n]*\n([\s\S]*?)(```|$)/g;
  let last = 0;
  for (let m = re.exec(md); m; m = re.exec(md)) {
    if (m.index > last) out.push({ type: "text", text: md.slice(last, m.index) });
    out.push({ type: "code", lang: m[1].toLowerCase(), code: m[2].replace(/\n$/, "") });
    last = re.lastIndex;
    if (m[0].length === 0) break;
  }
  if (last < md.length) out.push({ type: "text", text: md.slice(last) });
  return out.filter((b) => b.type === "code" || b.text.trim());
}
