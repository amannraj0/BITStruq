import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";
import { AssistantProvider } from "./components/Assistant";
import { Footer, Nav } from "./components/Shell";
import { ToastProvider } from "./components/ui";
import { Home } from "./pages/Home";

// Tool pages pull in the editor and SQL engine, so they load on demand.
const Sql = lazy(() => import("./pages/Sql").then((m) => ({ default: m.Sql })));
const Vault = lazy(() => import("./pages/Vault").then((m) => ({ default: m.Vault })));
const Playground = lazy(() => import("./pages/Playground").then((m) => ({ default: m.Playground })));
const Exchange = lazy(() => import("./pages/Exchange").then((m) => ({ default: m.Exchange })));
const Admin = lazy(() => import("./pages/Admin").then((m) => ({ default: m.Admin })));

const TITLES: Record<string, string> = {
  "/": "BITStruq: SQL, DSA and code practice for BIT Mesra",
  "/sql": "SQL Sandbox · BITStruq",
  "/vault": "Algo Vault · BITStruq",
  "/playground": "Code Playground · BITStruq",
  "/exchange": "Campus Exchange · BITStruq",
};

function Titles() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = TITLES[pathname] ?? "BITStruq";
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="text-5xl font-bold">Page not found</h1>
      <p className="mt-3 text-muted">That address doesn't match any tool.</p>
      <Link to="/" className="btn-primary mt-6">
        Go to the home page
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AssistantProvider>
          <Titles />
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-hi focus:px-3 focus:py-2 focus:text-bp-ink">
            Skip to content
          </a>
          <Nav />
          <div id="main">
            <Suspense fallback={<div className="mx-auto max-w-[1320px] px-6 py-16 text-muted">Loading…</div>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/sql" element={<Sql />} />
                <Route path="/vault" element={<Vault />} />
                <Route path="/playground" element={<Playground />} />
                <Route path="/exchange" element={<Exchange />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
          <Footer />
        </AssistantProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
