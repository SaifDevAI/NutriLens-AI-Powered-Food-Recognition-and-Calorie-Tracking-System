import { useState } from "react";
import foods from "../../data/foods.json";

export default function FoodPicker({ food, onChoose }) {
  const [search, setSearch] = useState("");
  const matches = foods.filter(item => item.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div>
      <label htmlFor="search">Search 101 foods</label>
      <input id="search" type="search" placeholder="Try pizza or sushi" value={search}
        onChange={event => setSearch(event.target.value)} />
      <div className="options">
        {matches.length === 0 && <p>No matching food. Try another name.</p>}
        {matches.map(item => (
          <button key={item.name} type="button" aria-pressed={item.name === food.name}
            onClick={() => onChoose(item)}>{item.name}</button>
        ))}
      </div>
    </div>
  );
}
