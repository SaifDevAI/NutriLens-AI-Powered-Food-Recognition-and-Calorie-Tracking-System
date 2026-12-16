import { useState } from "react";

export default function Week({ meals, goal, today }) {
  const [selected, setSelected] = useState(6);
  const days = [6, 5, 4, 3, 2, 1, 0].map(offset => {
    const date = new Date(today);
    date.setDate(date.getDate() - offset);
    const entries = meals.filter(meal => meal.date === date.toDateString());
    return {
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      date: date.toDateString(),
      count: entries.length,
      kcal: entries.reduce((sum, meal) => sum + meal.calories, 0)
    };
  });
  const scale = Math.max(goal, ...days.map(day => day.kcal));
  const current = days[selected];

  return (
    <section className="panel week">
      <div className="between"><h2>Weekly progress</h2><small>Last 7 days</small></div>
      <div className="bars">
        {days.map((day, index) => (
          <button key={day.date} onClick={() => setSelected(index)}
            aria-label={day.date + ", " + day.kcal + " kcal"} aria-pressed={selected === index}>
            <span className="track">
              <span style={{ height: day.kcal / scale * 100 + "%" }} />
            </span>
            {day.label}
          </button>
        ))}
        <div className="targetLine" style={{ top: (1 - goal / scale) * 116 }} />
      </div>
      <div className="between weeklyNote" aria-live="polite">
        <strong>{selected === 6 ? "Today" : current.label} · {current.count ? current.kcal + " kcal" : "No meals logged"}</strong>
        <span>Goal {goal} kcal</span>
      </div>
    </section>
  );
}
