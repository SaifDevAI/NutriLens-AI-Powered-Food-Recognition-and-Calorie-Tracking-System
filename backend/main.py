"""Local-only prediction API for the NutriLens demo."""
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException, UploadFile, Depends, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from api import auth, routes
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps
from pydantic import BaseModel

from contextlib import asynccontextmanager
from ml import model
from ml.model import classify
from api.pipeline_routes import pipeline
from database import db, predictions_collection
from pymongo.errors import PyMongoError

@asynccontextmanager
async def lifespan(app):
    model.model = model.load_model() if model.CHECKPOINT.is_file() else None
    yield
    model.model = None


app = FastAPI(title="NutriLens local scanner", lifespan=lifespan)
app.include_router(pipeline)
app.include_router(auth.router)
app.include_router(routes.router)
origins = ["http://127.0.0.1:3041", "http://localhost:3041", "http://127.0.0.1:8000", "http://localhost:8000"]


@app.middleware("http")
async def browser_origin(request: Request, call_next):
    origin = request.headers.get("origin")
    if origin and origin not in origins:
        return JSONResponse({"detail": "Unexpected origin."}, status_code=403)
    if request.method in ("POST", "PUT", "DELETE") and not origin and request.cookies.get("nutrilens"):
        return JSONResponse({"detail": "Missing origin."}, status_code=403)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
async def validation_error(request, error):
    # Never echo input values such as passwords in validation errors.
    return JSONResponse({"detail": "Please check the submitted fields."}, status_code=422)


@app.exception_handler(PyMongoError)
async def database_error(request, error):
    return JSONResponse({"detail": "Database unavailable. Try again."}, status_code=503)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:3041", "http://localhost:3041"],
    allow_credentials=True,
    allow_headers=["Content-Type", "Authorization"],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
)


@app.get("/health/database")
def database_health():
    try:
        db.command("ping")
    except PyMongoError:
        raise HTTPException(503, "MongoDB is unavailable.")
    return {"database": db.name, "status": "connected"}


class Match(BaseModel):
    name: str
    confidence: float
    grams: int
    calories: int


class Prediction(BaseModel):
    matches: list[Match]
    uncertain: bool


@app.post("/predict", response_model=Prediction)
def predict(file: UploadFile, user=Depends(auth.get_current_user)):
    if model.model is None:
        raise HTTPException(503, "Photo recognition is unavailable. The model has not been installed.")
    if file.size and file.size > 10_000_000:
        raise HTTPException(413, "Choose an image under 10 MB.")
    try:
        with Image.open(file.file, formats=["JPEG", "PNG", "WEBP"]) as photo:
            w, h = photo.size
            if w * h > 25_000_000 or max(w, h) > 10 * min(w, h):
                raise HTTPException(422, "Crop the photo closer to the food and try again.")
            image = ImageOps.exif_transpose(photo)
    except (OSError, ValueError, SyntaxError, Image.DecompressionBombError):
        raise HTTPException(400, "Choose a readable JPG, PNG or WebP image.")
    try:
        result = classify(image)
    except (RuntimeError, ValueError, OSError):
        raise HTTPException(503, "The scanner could not process this photo. Try another image.")
    predictions_collection.insert_one({
        "user_id": str(user["_id"]), "time": datetime.now(timezone.utc).isoformat(),
        "input": {"width": w, "height": h, "bytes": file.size},
        "model": "effnet_ls_seed43", **result,
    })
    return result
