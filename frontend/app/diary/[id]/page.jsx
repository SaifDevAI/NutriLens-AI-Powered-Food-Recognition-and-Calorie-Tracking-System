import Diary from "../page";
import foods from "../../../data/foods.json";
import { notFound } from "next/navigation";

export default async function FoodPage({ params }) {
  const { id } = await params;
  const food = foods[id];
  if (!food?.name || !food.kcal) notFound();
  return <Diary key={id} initialFood={food} />;
}
