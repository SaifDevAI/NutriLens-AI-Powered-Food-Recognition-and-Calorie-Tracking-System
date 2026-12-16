export default function MealRow({ meal, onEdit, onDelete }) {
  return (
    <div className="row">
      <div><strong>{meal.name}</strong><br />{meal.grams} g · {meal.calories} kcal</div>
      <button onClick={onEdit}>Edit</button>
      <button onClick={onDelete}>Remove</button>
    </div>
  );
}
