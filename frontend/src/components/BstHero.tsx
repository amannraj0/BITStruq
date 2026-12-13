import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

const KEYS = [50, 30, 70, 20, 40, 60, 80, 65];
type N = { key: number; parent?: number; depth: number; path: { at: number; dir: "left" | "right" }[] };

function build(keys: number[]) {
  const nodes: N[] = [];
  const child: Record<string, number> = {};
  for (const key of keys) {
    let cur: number | undefined = nodes.length ? keys[0] : undefined;
    let depth = 0;
    const path: N["path"] = [];
    let parent: number | undefined;
    while (cur !== undefined) {
      const dir = key < cur ? "left" : "right";
      path.push({ at: cur, dir });
      parent = cur;
      cur = child[`${cur}${dir}`];
      depth++;
    }
    if (parent !== undefined) child[`${parent}${path[path.length - 1].dir}`] = key;
    nodes.push({ key, parent, depth, path });
  }
  const sorted = [...keys].sort((a, b) => a - b);
  const pos = Object.fromEntries(nodes.map((n) => [n.key, { x: 50 + (sorted.indexOf(n.key) + 0.5) * (500 / sorted.length), y: 48 + n.depth * 74 }]));
  return { nodes, pos, sorted };
}

/** The hero drawing: keys are inserted into a binary search tree one at a time, then an inorder walk reads them back sorted. */
export function BstHero() {
  const reduce = useReducedMotion();
  const { nodes, pos, sorted } = useMemo(() => build(KEYS), []);
  // phase: inserting node i (probe step s), then inorder sweep step k
  const [count, setCount] = useState(reduce ? KEYS.length : 0);
  const [probe, setProbe] = useState(-1);
  const [sweep, setSweep] = useState(reduce ? sorted.length : -1);

  useEffect(() => {
    if (reduce) return;
    let alive = true;
    const timers: number[] = [];
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(() => alive && f(), ms));
    const cycle = () => {
      let t = 500;
      setCount(0);
      setSweep(-1);
      setProbe(-1);
      nodes.forEach((n, i) => {
        n.path.forEach((_, s) => {
          at(t, () => (setCount(i), setProbe(s)));
          t += 420;
        });
        at(t, () => (setCount(i + 1), setProbe(-1)));
        t += 520;
      });
      sorted.forEach((_, k) => {
        at(t, () => setSweep(k + 1));
        t += 330;
      });
      at(t + 2600, cycle);
    };
    cycle();
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [nodes, sorted, reduce]);

  const current = nodes[count];
  const caption =
    sweep >= 0 && count === nodes.length
      ? sweep < sorted.length
        ? "Inorder walk: left subtree, node, right subtree"
        : "Inorder output is sorted. Search and insert cost O(height)."
      : current && probe >= 0
        ? `insert ${current.key}: ${current.path
            .slice(0, probe + 1)
            .map((p) => `${current.key} ${p.dir === "left" ? "<" : ">"} ${p.at} → ${p.dir}`)
            .join(", ")}`
        : current
          ? `insert ${current.key}`
          : "";
  const visited = new Set(sorted.slice(0, Math.max(0, sweep)));
  const probing = current && probe >= 0 ? current.path[probe].at : undefined;

  return (
    <figure className="panel relative overflow-hidden p-4 sm:p-6" aria-label="Animated binary search tree insertion">
      <svg viewBox="0 0 600 316" className="w-full" role="img" aria-label={`Binary search tree built from keys ${KEYS.join(", ")}`}>
        {/* dimension line under the tree, like a drafting annotation */}
        <g stroke="rgb(160 185 255 / 0.25)" strokeWidth="1">
          <line x1="50" y1="304" x2="550" y2="304" />
          <line x1="50" y1="298" x2="50" y2="310" />
          <line x1="550" y1="298" x2="550" y2="310" />
        </g>
        {nodes.slice(0, count).map((n) =>
          n.parent === undefined ? null : (
            <motion.line
              key={`e${n.key}`}
              x1={pos[n.parent].x}
              y1={pos[n.parent].y}
              x2={pos[n.key].x}
              y2={pos[n.key].y}
              stroke="#ffd447"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.45 }}
            />
          ),
        )}
        {nodes.slice(0, count).map((n) => {
          const p = pos[n.key];
          const lit = visited.has(n.key);
          const isProbe = probing === n.key;
          return (
            <motion.g key={n.key} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ transformOrigin: `${p.x}px ${p.y}px` }} transition={{ type: "spring", stiffness: 420, damping: 22 }}>
              <circle cx={p.x} cy={p.y} r="22" fill={lit ? "#ffd447" : "#0a1735"} stroke={isProbe ? "#79c0ff" : lit ? "#ffd447" : "#eaf0ff"} strokeWidth={isProbe ? 3.5 : 2} />
              <text x={p.x} y={p.y + 5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700" fill={lit ? "#071026" : "#eaf0ff"}>
                {n.key}
              </text>
            </motion.g>
          );
        })}
        {/* ghost of the key being inserted, beside the node it is compared with */}
        {current && probing !== undefined && (
          <g>
            <circle cx={pos[probing].x + 40} cy={pos[probing].y - 22} r="15" fill="#79c0ff" />
            <text x={pos[probing].x + 40} y={pos[probing].y - 17.5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700" fill="#071026">
              {current.key}
            </text>
          </g>
        )}
      </svg>
      <div className="mt-1 flex min-h-[3.25rem] flex-col justify-between gap-2 border-t border-line pt-3 sm:flex-row sm:items-center">
        <figcaption className="font-mono text-[13px] text-muted">{caption}</figcaption>
        <div className="flex gap-1 font-mono text-[13px]" aria-label="Inorder output">
          {sorted.map((k) => (
            <span key={k} className={`rounded px-1.5 py-0.5 transition-colors ${visited.has(k) ? "bg-hi text-bp-ink" : "text-faint"}`}>
              {k}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
