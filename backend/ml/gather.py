"""Import the supplied v2 split manifests and saved test outputs, without images."""
import logging
from pathlib import Path
from zipfile import ZipFile
from pydantic import BaseModel, Field, ValidationError

ROOT = Path(__file__).parent.parent / "data"
RAW = ROOT / "raw/food101-v2"
VERSION = "effnet_ls_seed43"
SPLITS = ("train", "val", "test")


class Record(BaseModel):
    path: str = Field(pattern=r"^[a-z0-9_]+/[0-9]+$", max_length=100)


def gather():
    RAW.mkdir(parents=True, exist_ok=True)
    archive = ROOT.parent.parent / "local" / "project.zip"
    if archive.exists():
        with ZipFile(archive) as source:
            files = [f"splits/{part}_ids.txt" for part in SPLITS]
            files.append(f"runs/{VERSION}/test_logits.npz")
            for name in files:
                data = source.read("food_calorie_dl/results_v2/" + name)
                dest = RAW / Path(name).name
                if dest.exists() and dest.read_bytes() != data:
                    raise ValueError("Archive differs from stored version. Check source before replacing.")
                if not dest.exists():
                    dest.write_bytes(data)
    rows = {}
    for split in SPLITS:
        lines = (RAW / f"{split}_ids.txt").read_text().splitlines()
        rows[split] = []
        for number, line in enumerate(lines, 1):
            try:
                item = Record(path=line.strip().lower())
                rows[split].append(item.path)
            except ValidationError:
                logging.warning("Rejected %s row %d", split, number)
                rows[split].append(None)
    return rows
