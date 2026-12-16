"""Authenticated diary and administrator operations."""
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ml import model
from api.auth import get_current_user, require_admin, public
from database import users_collection as users, meals_collection as meals, predictions_collection as logs
from api.meals import Meal, list_meals, meal_filter, meal_values

router = APIRouter()


class Goal(BaseModel):
    goal: int = Field(ge=1, le=100000)


@router.put("/goal")
def save_goal(data: Goal, user=Depends(get_current_user)):
    users.update_one({"_id": user["_id"]}, {"$set": {"goal": data.goal}})
    return data


@router.get("/meals")
def history(user=Depends(get_current_user)):
    return list_meals(user["_id"])


@router.post("/meals", status_code=201)
def create(data: Meal, user=Depends(get_current_user)):
    meals.insert_one({**meal_values(data), "owner": user["_id"]})
    return history(user)


@router.put("/meals/{meal_id}")
def edit(meal_id: str, data: Meal, user=Depends(get_current_user)):
    result = meals.update_one(meal_filter(user["_id"], meal_id), {"$set": meal_values(data)})
    if not result.matched_count:
        raise HTTPException(404, "Meal not found.")
    return history(user)


@router.delete("/meals/{meal_id}")
def remove(meal_id: str, user=Depends(get_current_user)):
    if not meals.delete_one(meal_filter(user["_id"], meal_id)).deleted_count:
        raise HTTPException(404, "Meal not found.")
    return history(user)


class Activity(BaseModel):
    active: bool


@router.get("/admin", dependencies=[Depends(require_admin)])
def overview():
    accounts = [public(user) for user in users.find()]
    names = {user["id"]: user["name"] for user in accounts}
    entries = []
    for log in logs.find().sort("_id", -1).limit(100):
        best = log["matches"][0]
        entries.append({"id": str(log["_id"]), "user": names.get(log["user_id"], "Unknown"),
                        "food": best["name"], "confidence": round(best["confidence"] * 100, 1),
                        "time": log["time"]})
    return {"users": accounts, "predictions": entries, "count": logs.count_documents({}),
            "model": model.settings["winning_family"], "seed": model.settings["winning_seed"],
            "loaded": model.model is not None}


@router.put("/admin/users/{user_id}", dependencies=[Depends(require_admin)])
def set_active(user_id: str, data: Activity):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(404, "Invalid user.")
    changes = {"$set": {"active": data.active}}
    if not data.active:
        changes["$unset"] = {"session": ""}
    result = users.update_one({"_id": ObjectId(user_id), "role": "user"}, changes)
    if not result.matched_count:
        raise HTTPException(404, "Regular user not found.")
    return data


@router.post("/admin/reload", dependencies=[Depends(require_admin)])
def reload_model():
    try:
        model.model = model.load_model()
    except (OSError, ValueError, RuntimeError, KeyError, EOFError):
        raise HTTPException(503, "Reload failed. Check backend/models/best_model.pt.")
    return {"message": "EfficientNet reloaded successfully."}
