"use client";

import { useState } from "react";
import foods from "../data/foods.json";

export default function Portion() {
  const [grams, setGrams] = useState(175);
  const salmon = foods.find(food => food.name === "Grilled Salmon");
  return (
    <section id="steps">
      <div className="wrap guide">
        <img src="/salmon.png" alt="Salmon fillet with salad" />
        <div>
          <h2>How much salmon?</h2>
          <p>Slide to change the weight of the fillet. We multiply its weight by {salmon.kcal} kcal per 100 g. The salad and dressing go in your diary separately.</p>
          <div className="measure" aria-live="polite">
            <label htmlFor="weight">{grams} g</label>
            <strong>{Math.round(grams * salmon.kcal / 100)} kcal</strong>
          </div>
          <input type="range" id="weight" min="25" max="400" step="5" value={grams}
            onChange={event => setGrams(Number(event.target.value))} />
          <small>Example only. Calorie data is unverified.</small>
        </div>
      </div>
    </section>
  );
}
