"""Role-protected pipeline operations and stored classification metrics."""
from fastapi import APIRouter, Depends, HTTPException, Query
from api.auth import get_current_user, require_admin
from database import metrics_collection
from ml.gather import gather, VERSION
from ml.clean import clean
from ml.evaluate import evaluate
from ml.features import preprocess, settings
from zipfile import BadZipFile

pipeline = APIRouter()
admin = [Depends(require_admin)]


@pipeline.post("/pipeline/gather", dependencies=admin)
def import_records():
    try:
        return {key: len(rows) for key, rows in gather().items()}
    except (ValueError, OSError, KeyError, BadZipFile):
        raise HTTPException(422, "Check the project archive and saved split files.")


@pipeline.post("/pipeline/clean", dependencies=admin)
def audit_records():
    try:
        return clean(gather())[2]
    except (ValueError, OSError, KeyError, BadZipFile):
        raise HTTPException(422, "Check the project archive and saved split files.")


@pipeline.get("/pipeline/features", dependencies=admin)
def feature_config():
    return {"transforms": str(preprocess), "temperature": settings["fitted_temperature"]}


@pipeline.post("/pipeline/evaluate", dependencies=admin)
def run_evaluation():
    try:
        return evaluate()
    except (ValueError, OSError, KeyError, BadZipFile):
        raise HTTPException(422, "Check the saved scores, class order and split files.")


@pipeline.get("/metrics", dependencies=[Depends(get_current_user)])
def metrics(food: int = Query(0, ge=0, le=100)):
    report = metrics_collection.find_one({"_id": VERSION}, {"_id": 0, "curves": {"$slice": [food, 1]}})
    if not report:
        raise HTTPException(404, "No evaluation yet. Ask an administrator to run it.")
    if not report.get("curves"):
        raise HTTPException(422, "Missing ROC data. Ask an administrator to rerun evaluation.")
    report["roc"] = report.pop("curves")[0]
    report["food"] = food
    return report
