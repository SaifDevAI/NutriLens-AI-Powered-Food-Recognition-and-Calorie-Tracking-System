"use client";

import { useState } from "react";
import Link from "next/link";

export default function FoodList({ foods }) {
  const [query, setQuery] = useState("");
  const matches = foods.filter(food => food.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="foodRows">
      <input type="search" aria-label="Search foods" placeholder="Search foods" value={query}
        onChange={event => setQuery(event.target.value)} />
      <div className="foodColumns">
        <strong>Food ({matches.length})</strong><strong>Per 100 g</strong><strong>Per serving</strong>
      </div>
      {matches.map(food => (
        <Link key={food.name} href={"/diary/" + foods.indexOf(food)}>
          <strong>{food.name} ↗</strong>
          <span>{food.kcal} kcal</span>
          <span>{Math.round(food.kcal * food.grams / 100)} kcal <small>({food.grams} g)</small></span>
        </Link>
      ))}
      {!matches.length && <p>No foods found. Try a different name.</p>}
    </div>
  );
}
