"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import { api } from "../../components/Session";

export default function Admin() {
  const [data, setData] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("Users");
  const [search, setSearch] = useState("");

  async function refresh() {
    setBusy(true);
    try {
      setData(await api("/admin"));
      setNotice("");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function toggleUser(user) {
    setBusy(true);
    try {
      await api("/admin/users/" + user.id, "PUT", { active: !user.active });
      await refresh();
    } catch (error) {
      setNotice(error.message);
      setBusy(false);
    }
  }

  async function reload() {
    setBusy(true);
    try {
      const result = await api("/admin/reload", "POST");
      setData({ ...data, loaded: true });
      setNotice(result.message);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <main className="wrap inner">{notice || "Loading accounts…"}
    {notice && <button onClick={refresh}>Retry</button>}</main>;

  const { users, predictions } = data;
  const term = search.trim().toLowerCase();
  const matches = users.filter(user => (user.name + " " + user.email).toLowerCase().includes(term));

  return (
    <main className="wrap inner admin">
      <Link href="/dashboard">← Dashboard</Link>
      <h1>Admin overview</h1>
      <button className="pill outline" disabled={busy} onClick={refresh}>{busy ? "Updating…" : "Refresh data"}</button>
      {notice && <p role="status">{notice}</p>}
      <section className="summary" aria-live="polite">
        <div>Accounts<strong>{users.length}</strong></div>
        <div>Active accounts<strong>{users.filter(user => user.active).length}</strong></div>
        <div>Predictions<strong>{data.count}</strong></div>
      </section>
      <div className="tabs">
        {["Users", "Prediction log", "Model"].map(name => (
          <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>
        ))}
      </div>
      {tab === "Users" && <>
        <input type="search" placeholder="Find by name or email" aria-label="Search users"
          value={search} onChange={event => setSearch(event.target.value)} />
        {!matches.length && <p>No matching users.</p>}
        {matches.map(user => (
          <div key={user.id} className="adminRow">
            <div><strong>{user.name}</strong><small>{user.email}</small></div>
            <span>{user.role}</span>
            <span>{user.active ? "Active" : "Suspended"}</span>
            {user.role === "user" && <button className="pill outline" disabled={busy} onClick={() => toggleUser(user)}>
              {user.active ? "Suspend" : "Restore"}
            </button>}
          </div>
        ))}
      </>}
      {tab === "Prediction log" && <p>{predictions.length ? "Latest 100 scans at most. Times are local." : "No scans yet."}</p>}
      {tab === "Prediction log" && predictions.map(entry => (
        <div className="adminRow" key={entry.id}>
          <strong>{entry.user}</strong><span>{entry.food}</span>
          <span>{entry.confidence}% confidence</span><span>{new Date(entry.time).toLocaleString()}</span>
        </div>
      ))}
      {tab === "Model" && <section>
        <h3>EfficientNet · Food-101</h3>
        <p>{data.loaded ? "Loaded checkpoint" : "Model unavailable"} · {data.model} · seed {data.seed}</p>
        <button className="pill dark" disabled={busy} onClick={reload}>Reload model</button>
        <Link className="browse" href="/model">Read the model guide →</Link><p><Link className="browse" href="/metrics">Evaluate model and view charts →</Link></p>
      </section>}
    </main>
  );
}
