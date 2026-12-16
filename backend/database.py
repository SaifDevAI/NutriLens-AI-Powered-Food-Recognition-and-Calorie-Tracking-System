"""Shared connection for the local NutriLens database."""
import os
from pathlib import Path

from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv(Path(__file__).with_name(".env"))
client = MongoClient(os.environ["MONGO_URL"], serverSelectionTimeoutMS=3000)
db = client["nutrilens"]
users_collection = db["users"]
meals_collection = db["meals"]
predictions_collection = db["predictions"]
metrics_collection = db["model_metrics"]


if __name__ == "__main__":
    db.command("ping")
    existing = db.list_collection_names()
    for collection in (users_collection, meals_collection, predictions_collection, metrics_collection):
        if collection.name not in existing:
            db.create_collection(collection.name)
    print("Connected to nutrilens:", db.list_collection_names())
