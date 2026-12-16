"use client";

import { useState } from "react";
import Link from "next/link";
import foods from "../data/foods.json";

export default function FoodSearch() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = foods.filter(food => food.name.toLowerCase().includes(term));

  return (
    <div className="lookup">
      <input type="search" aria-label="Find food" placeholder="Search 101 foods" value={query}
        onChange={event => setQuery(event.target.value)} />
      {term && <div className="choices">
        {matches.length === 0 && <p>No match. Try a shorter name.</p>}
        {matches.map(food => (
          <Link key={food.name} href={"/diary/" + foods.indexOf(food)}>{food.name} →</Link>
        ))}
      </div>}
    </div>
  );
}
