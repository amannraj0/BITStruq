import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Prec } from "@codemirror/state";
import { tags as t } from "@lezer/highlight";
import CodeMirror, { EditorView, keymap, type Extension } from "@uiw/react-codemirror";
import { useMemo } from "react";

export type EditorLang = "sql" | "c" | "cpp" | "python" | "java" | "text";

const languages: Record<EditorLang, () => Extension[]> = {
  sql: () => [sql()],
  c: () => [cpp()],
  cpp: () => [cpp()],
  python: () => [python()],
  java: () => [java()],
  text: () => [],
};

export const langOf = (l: string): EditorLang =>
  ({ C: "c", "C++": "cpp", Python: "python", Java: "java", SQL: "sql", c: "c", cpp: "cpp", py: "python", python: "python", java: "java", sql: "sql" })[l] as EditorLang ?? "text";

// Blueprint palette for code: chalk text, highlighter keywords, sky types, mint strings.
const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword, t.moduleKeyword, t.definitionKeyword], color: "#ffd447" },
  { tag: [t.typeName, t.className, t.standard(t.typeName)], color: "#79c0ff" },
  { tag: [t.string, t.special(t.string), t.character], color: "#4fd6a0" },
  { tag: [t.number, t.bool, t.null], color: "#ffb38a" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "#6b80b3", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#c7d6ff" },
  { tag: [t.processingInstruction, t.meta], color: "#ff9cc2" },
  { tag: [t.operator, t.punctuation, t.bracket], color: "#9fb1db" },
]);

const theme = EditorView.theme(
  {
    "&": { backgroundColor: "transparent", color: "#eaf0ff", fontSize: "14px" },
    ".cm-content": { fontFamily: "var(--font-mono)", caretColor: "#ffd447", padding: "12px 0" },
    ".cm-gutters": { backgroundColor: "transparent", color: "#4f6496", border: "none", fontFamily: "var(--font-mono)" },
    ".cm-activeLine": { backgroundColor: "rgb(255 212 71 / 0.05)" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "#ffd447" },
    ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection": { backgroundColor: "rgb(121 192 255 / 0.25) !important" },
    ".cm-cursor": { borderLeftColor: "#ffd447", borderLeftWidth: "2px" },
    "&.cm-focused": { outline: "none" },
    ".cm-matchingBracket": { backgroundColor: "rgb(255 212 71 / 0.18)", outline: "none" },
    ".cm-tooltip": { backgroundColor: "#0a1735", border: "1px solid rgb(160 185 255 / 0.2)" },
    ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "#ffd447", color: "#071026" },
  },
  { dark: true },
);

type Props = {
  value: string;
  onChange?: (v: string) => void;
  lang: EditorLang;
  readOnly?: boolean;
  onRun?: () => void;
  minHeight?: string;
  maxHeight?: string;
  label: string;
};

export function Editor({ value, onChange, lang, readOnly, onRun, minHeight = "320px", maxHeight, label }: Props) {
  const extensions = useMemo(
    () => [
      ...languages[lang](),
      syntaxHighlighting(highlight),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": label }),
      // highest precedence: the default keymap binds Mod-Enter to "insert blank line"
      ...(onRun ? [Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (onRun(), true), preventDefault: true }]))] : []),
    ],
    [lang, onRun, label],
  );
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      readOnly={readOnly}
      editable={!readOnly}
      theme={theme}
      extensions={extensions}
      minHeight={minHeight}
      maxHeight={maxHeight}
      basicSetup={{ foldGutter: false, highlightActiveLine: !readOnly, highlightActiveLineGutter: !readOnly, autocompletion: !readOnly, searchKeymap: true }}
    />
  );
}
