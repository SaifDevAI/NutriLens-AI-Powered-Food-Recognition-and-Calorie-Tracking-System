"""Shared image transforms and score calibration for Food-101."""
import json
from pathlib import Path
import numpy as np
from torchvision import transforms

settings = json.loads((Path(__file__).parent.parent / "data" / "selection.json").read_text())
preprocess = transforms.Compose([
    transforms.Resize(160),
    transforms.CenterCrop(160),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])


def probabilities(scores):
    # Use the temperature fitted on validation data. Subtracting the row maximum
    # avoids overflow without changing the normalized probabilities.
    scaled = scores.astype(float) / settings["fitted_temperature"]
    weights = np.exp(scaled - scaled.max(axis=1, keepdims=True))
    return weights / weights.sum(axis=1, keepdims=True)
