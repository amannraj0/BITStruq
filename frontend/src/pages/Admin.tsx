import { useState } from "react";
import { TitleBlock } from "../components/ui";
import { api, timeAgo, type Feedback } from "../lib/api";

export function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem("bitstruq.admin") ?? "");
  const [items, setItems] = useState<Feedback[] | null>(null);
  const [err, setErr] = useState("");
  const open = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErr("");
    try {
      const p = await api.inbox(token);
      sessionStorage.setItem("bitstruq.admin", token);
      setItems(p.items);
    } catch (er) {
      setErr((er as Error).message);
    }
  };
  return (
    <main className="mx-auto max-w-[900px] px-4 py-10 sm:px-6">
      <TitleBlock title="Inbox" purpose="Feedback and contact messages. Requires the ADMIN_TOKEN configured on the server." />
      {items === null ? (
        <form onSubmit={open} className="panel flex max-w-md flex-col gap-3 p-5">
          <label className="font-semibold" htmlFor="tok">
            Admin token
          </label>
          <input id="tok" type="password" className="field" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="current-password" />
          {err && <p className="text-sm text-coral">{err}</p>}
          <button className="btn-primary" disabled={!token}>
            Open inbox
          </button>
        </form>
      ) : (
        <ul className="space-y-3">
          {items.length === 0 && <li className="text-muted">No messages yet.</li>}
          {items.map((f) => (
            <li key={f.id} className="panel p-4">
              <div className="mb-1 flex justify-between text-sm">
                <span className={f.kind === "contact" ? "font-semibold text-hi" : "font-semibold text-sky"}>
                  {f.kind === "contact" ? "Contact" : "Feedback"} from {f.name || "anonymous"}
                </span>
                <span className="text-faint">{timeAgo(f.created_at)}</span>
              </div>
              <p className="whitespace-pre-line">{f.message}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
