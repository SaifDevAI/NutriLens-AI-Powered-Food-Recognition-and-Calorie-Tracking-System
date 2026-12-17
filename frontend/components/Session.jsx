"use client";

import { createContext, useContext, useEffect, useState } from "react";
import NavLink from "./NavLink";
import { usePathname, useRouter } from "next/navigation";

const Session = createContext(null);
export function useSession() {
  return useContext(Session);
}

export async function api(path, method = "GET", data) {
  const options = { method, credentials: "include", cache: "no-store" };
  if (data instanceof FormData) options.body = data;
  else if (data) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(data);
  }
  let response;
  try {
    response = await fetch("http://" + window.location.hostname + ":8000" + path, options);
  } catch {
    throw new Error("Cannot reach NutriLens. Check the local API and try again.");
  }
  if (response.status === 401 && !["/me", "/token", "/logout"].includes(path)) {
    window.location.replace("/login?expired=1");
  }
  if (response.status === 401 && ["/me", "/logout"].includes(path)) return null;
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("NutriLens returned an unreadable response. Refresh and try again.");
  }
  if (!response.ok) throw new Error(typeof result?.detail === "string" ? result.detail : "Request failed. Please try again.");
  return result;
}

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const path = usePathname();
  const restricted = ["/admin", "/dashboard", "/metrics", "/diary"].some(route =>
    path === route || path.startsWith(route + "/"));
  const forbidden = path === "/admin" && user && user.role !== "admin";
  const expiresAt = user?.expiresAt;

  useEffect(() => {
    if (!expiresAt) return;
    const timer = setTimeout(() => {
      window.location.replace("/login?expired=1");
    }, Math.max(0, expiresAt * 1000 - Date.now()));
    return () => clearTimeout(timer);
  }, [expiresAt]);

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const account = await api("/me");
        if (active) {
          if (!account && expiresAt) {
            window.location.replace("/login?expired=1");
            return;
          }
          setUser(account);
          setChecked(true);
          setError("");
        }
      } catch {
        if (active) setError("Cannot reach NutriLens. Check the API and refresh.");
      }
    }
    check();
    const timer = setInterval(check, 30000);
    return () => { active = false; clearInterval(timer); };
  }, [path, expiresAt]);

  useEffect(() => {
    if (checked && restricted && !user) router.replace("/login");
    else if (forbidden) router.replace("/dashboard");
  }, [checked, restricted, user, forbidden, router]);

  async function logout() {
    try {
      await api("/logout", "POST");
      window.location.replace("/login");
    } catch {
      setError("Logout failed. Check the server and try again.");
    }
  }

  const blocked = restricted && (!checked || !user || forbidden);
  return (
    <Session.Provider value={{ user, setUser, logout }}>
      {error && <p className="wrap" role="alert">{error} <button onClick={() => window.location.reload()}>Refresh</button></p>}
      {blocked ? (!error && <p className="wrap inner">Checking account…</p>) : children}
    </Session.Provider>
  );
}

export function AccountLinks() {
  const { user, logout } = useSession();
  return (
    <div className="accountLinks">
      {user ? <>
        {user.role === "admin" && <NavLink href="/admin">Admin</NavLink>}
        <button onClick={logout}>Log out</button>
        <NavLink className="pill dark" href="/dashboard">Dashboard</NavLink>
      </> : <>
        <NavLink href="/login">Log in</NavLink>
        <NavLink className="pill dark" href="/register">Sign up</NavLink>
      </>}
    </div>
  );
}
