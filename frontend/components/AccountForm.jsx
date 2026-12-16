"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "./Session";

export default function AccountForm({ register = false }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!register && window.location.search === "?expired=1") {
      setMessage("Your session has expired. Please sign in again.");
    }
  }, [register]);

  async function validate(event) {
    event.preventDefault();
    if (register && password !== confirm) {
      setMessage("The passwords do not match.");
      return;
    }
    if (register && (!name.trim() || password.trim().length < 8)) {
      setMessage("Enter a name and at least 8 password characters.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      if (register) await api("/register", "POST", { name, email, password });
      const form = new FormData();
      form.append("username", email.trim());
      form.append("password", password);
      const data = await api("/token", "POST", form);
      window.location.replace(data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (error) {
      setMessage(error.message);
      setBusy(false);
    }
  }

  return (
    <main className="wrap account">
      <div className="accountPhoto photo Pizza" aria-hidden="true" />
      <form onSubmit={validate} onChange={() => setMessage("")}>
        <h1>{register ? "Create account" : "Welcome back"}</h1>
        {register && <>
          <label htmlFor="name">Name</label>
          <input id="name" required maxLength={70} value={name}
            onChange={event => setName(event.target.value)} />
        </>}
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" placeholder="you@example.com" required value={email}
          onChange={event => setEmail(event.target.value)} />
        <label htmlFor="password">Password</label>
        <div className="password">
          <input id="password" type={visible ? "text" : "password"} required
            minLength={register ? 8 : 1} value={password}
            maxLength={128} autoComplete={register ? "new-password" : "current-password"} onChange={event => setPassword(event.target.value)} />
          <button type="button" onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"}</button>
        </div>
        {register && <>
          <small>Use at least 8 characters.</small>
          <label htmlFor="confirm">Confirm password</label>
          <input id="confirm" type={visible ? "text" : "password"} required autoComplete="new-password"
            value={confirm} onChange={event => setConfirm(event.target.value)} />
        </>}
        {message && <p role="status">{message}</p>}
        <button disabled={busy} className="pill dark">{busy ? "Please wait…" : register ? "Create account" : "Log in"}</button>
        <p>{register ? "Already registered? " : "New to NutriLens? "}
          <Link href={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link>
        </p>

      </form>
    </main>
  );
}
