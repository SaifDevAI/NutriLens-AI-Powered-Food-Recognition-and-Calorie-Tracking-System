"""Audit split identifiers, reject leakage and validate the frozen test arrays."""
import logging
import numpy as np

from ml.gather import RAW


def clean(rows):
    summary = {}
    seen = set()
    for split, items in rows.items():
        valid = list(dict.fromkeys(item for item in items if item))
        missing = items.count(None)
        summary[split] = dict(before=len(items), after=len(valid), missing=missing,
                              duplicates=len(items) - missing - len(valid))
        logging.info("%s cleaning: %s", split, summary[split])
        if seen.intersection(valid):
            raise ValueError("An image ID occurs in more than one split.")
        if split == "test" and len(valid) != len(items):
            raise ValueError("Invalid test IDs. Repair the source to preserve score alignment.")
        rows[split] = valid
        seen.update(valid)

    with np.load(RAW / "test_logits.npz", allow_pickle=False) as data:
        scores, labels = data["logits"], data["targets"]
    if scores.shape != (len(rows["test"]), 101) or labels.shape != (len(scores),):
        raise ValueError("Scores and IDs are not aligned.")
    if not np.isfinite(scores).all() or not np.issubdtype(labels.dtype, np.integer):
        raise ValueError("Missing scores or invalid labels.")
    if set(labels.tolist()) != set(range(101)):
        raise ValueError("Expected all 101 classes.")
    return scores, labels, summary
