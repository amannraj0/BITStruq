import { describe, expect, it } from "vitest";
import { fromB64, timeAgo, toB64 } from "../lib/api";
import { splitFences } from "../lib/markdown";

describe("base64", () => {
  it("round-trips unicode source code", () => {
    const src = 'print("नमस्ते, BIT Mesra ✓")';
    expect(fromB64(toB64(src))).toBe(src);
  });
});

describe("splitFences", () => {
  it("separates prose and code", () => {
    const b = splitFences("Use a map.\n```python\nd = {}\n```\nDone.");
    expect(b).toEqual([
      { type: "text", text: "Use a map.\n" },
      { type: "code", lang: "python", code: "d = {}" },
      { type: "text", text: "\nDone." },
    ]);
  });
});

describe("timeAgo", () => {
  it("formats", () => {
    const now = Date.parse("2026-12-13T12:00:00Z");
    expect(timeAgo("2026-12-13T11:59:30Z", now)).toBe("just now");
    expect(timeAgo("2026-12-13T09:00:00Z", now)).toBe("3 hours ago");
    expect(timeAgo("2026-12-12T12:00:00Z", now)).toBe("1 day ago");
  });
});
