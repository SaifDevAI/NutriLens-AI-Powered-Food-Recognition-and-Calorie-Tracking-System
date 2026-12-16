"""Keep each meal query scoped to the authenticated account."""
from datetime import datetime
from bson import ObjectId
from fastapi import HTTPException
from pydantic import BaseModel, Field

from database import meals_collection
from ml.model import foods

rates = {item["display_name"]: float(item["kcal_per_100g"]) for item in foods}


class Meal(BaseModel):
    name: str
    grams: int = Field(ge=1, le=10000)
    date: str = Field(max_length=20)


def meal_values(meal):
    if meal.name not in rates:
        raise HTTPException(422, "Choose a food from the library.")
    try:
        day = datetime.strptime(meal.date, "%a %b %d %Y")
    except ValueError:
        raise HTTPException(422, "Invalid meal date.")
    return {
        "name": meal.name,
        "grams": meal.grams,
        "date": day.strftime("%a %b %d %Y"),
        "calories": int(rates[meal.name] * meal.grams / 100 + 0.5),
    }


def meal_filter(owner, meal_id):
    if not ObjectId.is_valid(meal_id):
        raise HTTPException(404, "Meal not found.")
    return {"_id": ObjectId(meal_id), "owner": owner}


def list_meals(owner):
    records = meals_collection.find({"owner": owner}, {"owner": 0}).sort("_id", -1)
    result = []
    for record in records:
        record["id"] = str(record.pop("_id"))
        result.append(record)
    return result
