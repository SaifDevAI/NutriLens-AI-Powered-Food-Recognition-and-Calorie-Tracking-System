"""Local Food-101 inference adapted from the supplied food_calorie_dl project."""
import csv
import json
from pathlib import Path

import torch
from ml.features import preprocess, settings
from torchvision.models import efficientnet_b0

ROOT = Path(__file__).parent.parent / "data"
CHECKPOINT = ROOT.parent / "models" / "best_model.pt"
with (ROOT / "calories.csv").open(encoding="utf-8") as table:
    library = {row["class_name"]: row for row in csv.DictReader(table)}
order = json.loads((ROOT / "classes.json").read_text())
foods = [library[key] for key in order]


def load_model():
    state = torch.load(CHECKPOINT, map_location="cpu", weights_only=True)
    if state["config"]["run_name"] != "effnet_ls_seed43" or len(foods) != 101:
        raise ValueError("Check the model version and Food-101 table.")
    network = efficientnet_b0(weights=None, num_classes=101)
    network.load_state_dict(state["model_state_dict"])
    return network.eval()


model = None  # Set by FastAPI lifespan.


@torch.inference_mode()
def classify(image):
    batch = preprocess(image.convert("RGB")).unsqueeze(0)
    scores = model(batch) / settings["fitted_temperature"]
    probabilities = torch.softmax(scores, dim=1)[0]
    top = probabilities.topk(3)
    results = []
    for index, probability in zip(top.indices.tolist(), top.values.tolist()):
        food = foods[index]
        grams = int(food["typical_serving_g"])
        rate = float(food["kcal_per_100g"])
        results.append({
            "name": food["display_name"],
            "confidence": probability,
            "grams": grams,
            "calories": int(rate * grams / 100 + 0.5),
        })
    return {
        "matches": results,
        "uncertain": results[0]["confidence"] < settings["derived_low_confidence_threshold"],
    }
