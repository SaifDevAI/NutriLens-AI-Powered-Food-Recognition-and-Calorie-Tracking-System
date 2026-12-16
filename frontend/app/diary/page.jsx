"use client";

import { useState } from "react";
import foods from "../../data/foods.json";
import FoodPicker from "./FoodPicker";
import MealRow from "./MealRow";
import useMeals from "../../hooks/useMeals";

const salmon = foods.find(item => item.name === "Grilled Salmon");

export default function Diary({ initialFood = salmon }) {
  const { meals, saveMeal, status, busy, loaded, loadMeals } = useMeals();
  const [food, setFood] = useState(initialFood);
  const [grams, setGrams] = useState(initialFood.grams);
  const [editing, setEditing] = useState(null);
  const calories = Math.round(food.kcal * Number(grams) / 100);
  const today = new Date().toDateString();
  const daily = meals.filter(meal => meal.date === today);
  const total = daily.reduce((sum, meal) => sum + meal.calories, 0);
  const previous = meals.filter(meal => meal.date !== today);

  function choose(item) {
    setFood(item);
    setGrams(item.grams);
  }

  async function save(event) {
    event.preventDefault();
    const date = meals.find(meal => meal.id === editing)?.date || today;
    const ok = await saveMeal(editing ? "PUT" : "POST", { name: food.name, grams: Number(grams), date }, editing);
    if (ok) setEditing(null);
  }

  function edit(meal) {
    setEditing(meal.id);
    setFood(foods.find(item => item.name === meal.name));
    setGrams(meal.grams);
    document.getElementById("grams").focus();
  }

  async function remove(id) {
    if (!await saveMeal("DELETE", null, id)) return;
    if (editing === id) setEditing(null);
  }

  return (
    <main className="wrap inner">
      <small className="eyebrow">Manual tracking</small>
      <h2>Food library</h2>
      <p>Estimates use unverified sample data. Meals are saved to your account.</p>
      <div className="columns">
        <form onSubmit={save}>
          <FoodPicker food={food} onChoose={choose} />
          <h3>{food.name}</h3>
          <p>{food.kcal} kcal per 100 g</p>
          <label htmlFor="grams">Portion in grams</label>
          <input id="grams" type="number" required min="1" max="10000" value={grams}
            onChange={event => setGrams(event.target.value)} />
          <h3 aria-live="polite">{grams > 0 && grams <= 10000 ? calories + " kcal" : "Enter 1–10,000 grams"}</h3>
          <button disabled={busy || !loaded} className="pill dark">{editing === null ? "Add to diary" : "Save changes"}</button>
          {editing !== null && <button type="button" onClick={() => setEditing(null)}>Cancel</button>}
        </form>
        <section id="log" aria-live="polite">
          <small>Today’s diary</small>
          {loaded && <h2>{total} kcal</h2>}
          {!loaded && !busy && <button className="pill outline" onClick={loadMeals}>Retry diary</button>}
          {status && <p>{status}</p>}
          {!daily.length && !status && <p>No meals yet. Pick a food and add your first portion.</p>}
          {daily.map(meal => <MealRow key={meal.id} meal={meal} onEdit={() => edit(meal)} onDelete={() => remove(meal.id)} />)}
          {previous.length > 0 && <h3>Earlier meals</h3>}
          {previous.map(meal => (
            <div key={meal.id}>
              <p>{meal.date}</p>
              <MealRow meal={meal} onEdit={() => edit(meal)} onDelete={() => remove(meal.id)} />
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
