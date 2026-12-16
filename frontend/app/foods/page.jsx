import foods from "../../data/foods.json";
import FoodList from "./FoodList";
import "./foods.css";

export const revalidate = 60;

export default function FoodsPage() {
  const now = new Date();
  const examples = ["Pancakes", "Sushi", "Pizza"];
  const name = examples[Math.floor(now.getTime() / 60000) % examples.length];
  const food = foods.find(item => item.name === name);

  return (
    <main className="wrap catalogue">
      <div className="catalogueIntro">
        <div>
          <h1>Food library</h1>
          <p>Compare {foods.length} foods per 100 g or by serving. Sign in to log a meal.</p>
          <small>Calorie estimates are unverified.</small>
        </div>
        <div className="portionExample">
          <div className={"photo " + name} />
          <div>
            <small>Serving example</small>
            <h3>{food.name}</h3>
            {food.grams} g · {Math.round(food.grams * food.kcal / 100)} kcal
          </div>
        </div>
      </div>
      <FoodList foods={foods} />
      <small>Page generated <time dateTime={now.toISOString()}>{now.toUTCString()}</time></small>
    </main>
  );
}
