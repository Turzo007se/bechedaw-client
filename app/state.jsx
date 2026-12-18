"use client";
import { useState, useContext, useEffect, createContext } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
const Context = createContext(null);
export const useShop = () => useContext(Context);
export const cash = (n) => "৳" + Number(n).toLocaleString("en-US");
export const date = (d) => new Date(d).toLocaleDateString("en-GB");
export const base = (u) => "/dashboard/" + (u?.role || "user");
export const selling = (u) =>
  u?.role === "seller" && u.sellerStatus === "approved";
export const purchases = (u) =>
  base(u) + (u?.role === "seller" ? "/purchases" : "/orders");
export async function api(
  path,
  body,
  secure = false,
  method = body ? "POST" : "GET",
) {
  const headers = { "Content-Type": "application/json" };
  if (secure) {
    const { token } = await api("/auth/token");
    headers.Authorization = "Bearer " + token;
  }
  const response = await fetch("/api" + path, {
    headers,
    method,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await response
    .json()
    .catch(() => ({ message: "Service unavailable." }));
  if (!response.ok) throw Error(data.message || "Please try again.");
  return data;
}
export function useData(path, secure = false) {
  const { version } = useShop(),
    [state, set] = useState({});
  useEffect(() => {
    let active = true;
    if (path)
      api(path, null, secure)
        .then((data) => active && set({ path, data }))
        .catch((err) => active && set({ path, error: err.message }));
    return () => {
      active = false;
    };
  }, [path, version, secure]);
  return state.path === path ? state : {};
}
export function Loading() {
  return (
    <div className="grid gap-4 py-6" aria-label="Loading">
      <div className="skeleton h-8 w-1/3" />
      <div className="skeleton h-36" />
      <div className="skeleton h-10" />
    </div>
  );
}
export function Wait({ data, error, children }) {
  return error ? (
    <div className="panel">
      {error} <Link href="/">Return home</Link>
    </div>
  ) : data == null ? (
    <Loading />
  ) : (
    children
  );
}
export function Empty({ children = "Nothing here yet." }) {
  return <div className="panel muted">{children}</div>;
}
export default function Provider({ children }) {
  const [user, set] = useState(),
    [toast, tell] = useState(),
    [version, refresh] = useState(0),
    [busy, spin] = useState(false),
    [cats, categories] = useState([]);
  const router = useRouter();
  async function load() {
    await api("/account/me", null, true)
      .then(set)
      .catch(() => set(null));
  }
  useEffect(() => {
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);
  useEffect(() => {
    if (user?.app?.status !== "pending") return;
    const timer = setInterval(() => {
      if (!document.hidden) load();
    }, 30000);
    return () => clearInterval(timer);
  }, [user?.app?.status]);
  useEffect(() => {
    api("/categories")
      .then(categories)
      .catch((e) => tell(e.message));
  }, [version]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => tell(null), 3600);
      return () => clearTimeout(t);
    }
  }, [toast]);
  async function act(fn, message = "Saved", to) {
    if (busy) return;
    spin(true);
    try {
      await fn();
      await load();
      refresh((x) => x + 1);
      if (message) tell(message);
      if (to) router.push(to);
      return true;
    } catch (e) {
      tell(e.message);
      return false;
    } finally {
      spin(false);
    }
  }
  const change = (path, data, to, msg, method) =>
    act(() => api(path, data, true, method), msg, to);
  return (
    <Context.Provider
      value={{ user, cats, version, busy, act, change, tell, router }}
    >
      {children}
      {busy && (
        <div className="working">
          <span className="loading loading-spinner" /> Working…
        </div>
      )}
      {toast && (
        <div role="status" className="notice">
          {toast}
        </div>
      )}
    </Context.Provider>
  );
}
