"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, useSession } from "../../components/Session";
import PerformanceCharts from "./PerformanceCharts";
import Confusion from "./Confusion";
import "./metrics.css";

export default function Metrics() {
  const { user } = useSession();
  const [food, setFood] = useState(0);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let current = true;
    setBusy(true);
    setReport(null);
    setError("");
    api("/metrics?food=" + food)
      .then(data => { if (current) setReport(data); })
      .catch(err => { if (current) setError(err.message); })
      .finally(() => { if (current) setBusy(false); });
    return () => { current = false; };
  }, [food, refresh]);

  async function evaluate() {
    setBusy(true);
    try {
      await api("/pipeline/evaluate", "POST");
      setRefresh(value => value + 1);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="wrap metrics">
      <Link href="/dashboard">← Dashboard</Link>
      <div className="metricHead">
        <h1>Model <em>performance</em></h1>
        {user.role === "admin" && <button disabled={busy} className="pill dark" onClick={evaluate}>Run evaluation</button>}
      </div>
      {busy && <div role="status">Updating results…</div>}
      {error && <p role="alert">{error} <button onClick={() => setRefresh(refresh + 1)}>Retry</button></p>}
      {report && <>
        <section className="scoreBanner">
          <div>
            <small>{report.source}</small>
            <h2>{(report.accuracy * 100).toFixed(2)}% accuracy</h2>
            {report.correct.toLocaleString()} correct predictions from {report.count.toLocaleString()} test photos
          </div>
          <div><strong>EfficientNet-B0</strong><br />{report.version}<br />Evaluated {new Date(report.evaluated).toLocaleString()}</div>
        </section>
        <div className="metricHead">
          <p>Explore a dish to see how well the model separates it from other foods.</p>
          <label>Actual dish
            <select value={food} disabled={busy} onChange={event => setFood(Number(event.target.value))}>
              {report.labels.map((label, i) => <option key={label} value={i}>{label}</option>)}
            </select>
          </label>
        </div>
        <PerformanceCharts report={report} />
        <Confusion report={report} onSelect={setFood} />
        <section className="audit">
          <h2>Evaluation data</h2>
          <p>Training {report.audit.train.after.toLocaleString()} · Validation {report.audit.val.after.toLocaleString()} · Test {report.count.toLocaleString()}</p>
          <p>These results measure food recognition using saved test scores. They do not measure portion size or calorie accuracy. Split IDs were checked for missing entries, duplicates and overlap. Original images have not been audited.</p>
        </section>
      </>}
    </main>
  );
}
