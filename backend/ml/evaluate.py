"""Evaluate archived EfficientNet scores against held-out Food-101 targets."""
import csv
import json
from datetime import datetime, timezone

import numpy as np
from ml.gather import ROOT, VERSION, gather
from ml.clean import clean
from ml.features import probabilities
from database import metrics_collection


def class_order(ids, labels):
    order = [None] * 101
    for path, label in zip(ids, labels.tolist()):
        name = path.split("/")[0]
        if order[label] not in (None, name):
            raise ValueError("Test labels do not match their image IDs.")
        order[label] = name
    if len(set(order)) != 101:
        raise ValueError("Unexpected class order.")
    return order


def roc_curve(actual, scores):
    # Sweep thresholds from high to low. Equal scores must enter together.
    order = np.argsort(-scores)
    ranked = actual[order]
    ends = np.r_[np.diff(scores[order]) != 0, True]
    true_hits = np.cumsum(ranked)[ends]
    false_hits = np.cumsum(~ranked)[ends]
    x = np.r_[0, false_hits / false_hits[-1]]
    y = np.r_[0, true_hits / true_hits[-1]]
    area = np.trapezoid(y, x)
    # Keep every corner of the staircase, dropping only collinear points.
    keep = np.ones(len(x), dtype=bool)
    # Preserve diagonal steps when a tie contains both positive and negative cases.
    dx, dy = np.diff(x), np.diff(y)
    keep[1:-1] = dx[:-1] * dy[1:] != dy[:-1] * dx[1:]
    return {"auc": float(area), "points": list(zip(x[keep].tolist(), y[keep].tolist()))}


def evaluate():
    rows = gather()
    scores, labels, audit = clean(rows)
    order = class_order(rows["test"], labels)
    with (ROOT / "calories.csv").open(encoding="utf8") as file:
        names = {row["class_name"]: row["display_name"] for row in csv.DictReader(file)}
    if set(order) != set(names):
        raise ValueError("Food library differs from the evaluated classes.")
    mapping = ROOT / "classes.json"
    if mapping.exists() and json.loads(mapping.read_text()) != order:
        raise ValueError("Class mapping differs from the deployed model.")
    if not mapping.exists():
        mapping.write_text(json.dumps(order, indent=2))

    predicted = scores.argmax(axis=1)
    matrix = np.zeros((101, 101), dtype=int)
    np.add.at(matrix, (labels, predicted), 1)
    correct = matrix.diagonal()
    support = matrix.sum(axis=1)
    precision = correct / np.maximum(matrix.sum(axis=0), 1)
    recall = correct / support
    f1 = 2 * correct / (support + matrix.sum(axis=0))
    probs = probabilities(scores)
    curves = [roc_curve(labels == i, probs[:, i]) for i in range(101)]
    result = {
        "version": VERSION, "evaluated": datetime.now(timezone.utc).isoformat(),
        "source": "Food-101 · saved test scores", "audit": audit,
        "count": len(labels), "correct": int(matrix.trace()),
        "accuracy": float(matrix.trace() / len(labels)),
        "precision": float(precision.mean()), "recall": float(recall.mean()), "f1": float(f1.mean()),
        "labels": [names[key] for key in order], "matrix": matrix.tolist(),
        "support": support.tolist(), "curves": curves,
    }
    metrics_collection.replace_one({"_id": VERSION}, result, upsert=True)
    return {k: v for k, v in result.items() if k not in ("matrix", "curves", "support", "labels")}


if __name__ == "__main__":
    print(evaluate())
