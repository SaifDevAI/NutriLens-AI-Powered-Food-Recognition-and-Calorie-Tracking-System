"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import useMeals from "../../hooks/useMeals";
import Scanner from "./Scanner";
import Week from "./Week";
import { api, useSession } from "../../components/Session";
import "./dashboard.css";

export default function Dashboard() {
  const { meals, saveMeal, status, busy, loaded, loadMeals } = useMeals();
  const { user, setUser } = useSession();
  const goal = user.goal;
  const [draft, setDraft] = useState(null);
  const [warning, setWarning] = useState("");
  const [today, setToday] = useState("");

  useEffect(() => {
    function checkDate() {
      setToday(new Date().toDateString());
    }
    checkDate();
    const timer = setInterval(checkDate, 30000);
    return () => clearInterval(timer);
  }, []);

  async function saveGoal(event) {
    event.preventDefault();
    try {
      const data = await api("/goal", "PUT", { goal: Number(draft) });
      setUser({ ...user, goal: data.goal });
      setDraft(null);
      setWarning("");
    } catch (error) {
      setWarning(error.message);
    }
  }

  function addMeal(meal) {
    const date = new Date().toDateString();
    setToday(date);
    return saveMeal("POST", { ...meal, date });
  }

  const entries = meals.filter(meal => meal.date === today);
  const total = entries.reduce((sum, meal) => sum + meal.calories, 0);
  const percent = total / goal * 100;

  return (
    <main className="wrap overview">
      <div className="between greeting">
        <div><small>{today}</small><h1>Hello, <em>{user.name.split(" ")[0]}.</em></h1></div>
        <div className="accountLinks">
          <Link href="/metrics">Model metrics</Link>
          <Link className="pill dark" href="/diary">+ Log a meal</Link>
        </div>
      </div>
      <div className="board">
        <section className="panel daily">
          <div className="between">
            <h2>Daily calorie goal</h2>
            <button onClick={() => setDraft(draft === null ? goal : null)}>{draft === null ? "Edit goal" : "Cancel"}</button>
          </div>
          {draft !== null ? <form onSubmit={saveGoal}>
            <label htmlFor="goal">Daily goal in kcal</label>
            <input id="goal" type="number" required min="1" max="100000" value={draft}
              onChange={event => setDraft(event.target.value)} />
            <button className="pill lime">Save goal</button>
          </form> : !loaded ? <p>Daily goal: {goal} kcal. Diary totals unavailable.</p> : <div className="goalBody">
            <div className="ring" style={{ background: `conic-gradient(#bcf473 ${Math.min(percent,100)}%, #346250 0)` }}>
              <div><strong>{Math.round(percent)}%</strong>of goal</div>
            </div>
            <div aria-live="polite">
              <strong>{total.toLocaleString("en-US")} <small>kcal</small></strong>
              <p>of {goal.toLocaleString("en-US")} kcal logged</p>
              <b>{Math.abs(goal-total)} kcal {total > goal ? "over goal" : "remaining"}</b>
            </div>
          </div>}
          {warning && <p>{warning}</p>}
        </section>
        {today && loaded && <Week meals={meals} goal={goal} today={today} />}
        <section className="panel mealList">
          <div className="between"><h2>Today’s meals</h2><Link href="/diary#log">View diary →</Link></div>
          {status && <p role="status">{status}</p>}
          {!loaded && !busy && <button className="pill outline" onClick={loadMeals}>Retry diary</button>}
          {!entries.length && !status && <p>No meals logged today. Add a meal from the library or try the scanner.</p>}
          {entries.map(meal => (
            <div className="mealLine" key={meal.id}>
              {["Pizza","Sushi","Pancakes"].includes(meal.name)
                ? <div className={"thumb photo " + meal.name} />
                : meal.name === "Grilled Salmon" ? <img className="thumb" src="/salmon.png" alt="" />
                : <span className="thumb">{meal.name[0]}</span>}
              <div><strong>{meal.name}</strong><small>{meal.grams} g</small></div>
              <b>{meal.calories} kcal</b>
            </div>
          ))}
        </section>
        <Scanner onAdd={addMeal} busy={busy || !loaded} />
      </div>
      <p>Calorie estimates are unverified. The starting goal is editable.</p>
    </main>
  );
}
