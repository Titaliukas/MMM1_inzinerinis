"""HTTP API around the trained model in ../model (prediction only, no training)."""

import importlib
import os
import sys
import threading
from pathlib import Path

import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel, Field, ValidationError

MODEL_DIR = Path(__file__).resolve().parent.parent / "model"
MAX_PHOTOS = 30


def _load_script():
    """Import prognozuoti_rf_nuotraukos.py, which opens the pickle relative to the cwd."""
    sys.path.insert(0, str(MODEL_DIR))
    cwd = os.getcwd()
    os.chdir(MODEL_DIR)
    try:
        return importlib.import_module("prognozuoti_rf_nuotraukos")
    finally:
        os.chdir(cwd)


script = _load_script()
bundle = script.B
# cloudpickle restores the notebook globals that preprocess_record refers to.
train_globals = bundle["preprocess"].__globals__
clip_lock = threading.Lock()

# Test-set results of the random forest, from results/ written by model/retrain.py.
METRICS = {
    "details": {"r2": 0.63, "mape": 29.18, "mae": 350642},
    "photos": {"r2": 0.74, "mape": 26.44, "mae": 310395},
    "trees": 15,
    "depth": 9,
    "min_leaf": 5,
}

app = FastAPI(title="Costa del Sol price estimator")


class Property(BaseModel):
    town: str = Field(min_length=1)
    type: str = Field(min_length=1)
    bedrooms: int = Field(ge=0, le=20)
    bathrooms: int = Field(ge=0, le=20)
    indoor_sqm: float = Field(ge=20)
    outdoor_sqm: float | None = Field(default=None, ge=0)
    features: list[str] = []

    def to_record(self):
        """The original dataset row format expected by preprocess_record."""
        return {
            "location": f"{self.town}, Costa del Sol",
            "title": f"{self.bedrooms} Bedroom {self.type}",
            "bedrooms": self.bedrooms,
            "bathrooms": self.bathrooms,
            "indoor_sqm": self.indoor_sqm,
            "outdoor_sqm": self.outdoor_sqm,
            "features": "|".join(self.features),
        }


@app.get("/meta")
def meta():
    return {
        "towns": sorted(train_globals["top_towns_set"]) + ["other"],
        "types": sorted(set(train_globals["top_types_set"]) - {"other"}) + ["other"],
        "features": sorted(
            c.removeprefix("feat_").replace("_", " ") for c in train_globals["feat_cols"]
        ),
        "bounds": {
            col: float(upper) for col, (_, upper) in train_globals["bounds"].items()
        },
        "metrics": METRICS,
    }


def _open_photos(uploads):
    if len(uploads) > MAX_PHOTOS:
        raise HTTPException(400, f"Upload at most {MAX_PHOTOS} photos.")
    images = []
    for upload in uploads:
        try:
            images.append(Image.open(upload.file).convert("RGB"))
        except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
            raise HTTPException(400, f"{upload.filename} is not a readable image.")
    return images


@app.post("/predict")
def predict(data: str = Form(...), photos: list[UploadFile] = File(default=[])):
    try:
        prop = Property.model_validate_json(data)
    except ValidationError as error:
        first = error.errors()[0]
        field = ".".join(str(part) for part in first["loc"])
        raise HTTPException(400, f"{field}: {first['msg']}")

    record = prop.to_record()
    base_log = bundle["model"].predict(bundle["preprocess"](record))[0]
    final_log = base_log
    clip_scores = None

    images = _open_photos(photos)
    if images:
        with clip_lock:
            features = script.photo_features(images)
        low, high = bundle["corr"]
        correction = np.clip(bundle["photo_model"].predict(features)[0], low, high)
        final_log = base_log + float(correction)
        # Each score is a logit difference; the sigmoid is the softmax over the prompt pair.
        probabilities = 1 / (1 + np.exp(-features[0]))
        clip_scores = dict(zip(bundle["prompt_pairs"], probabilities.tolist()))

    base_price = float(bundle["to_price"](base_log))
    price = float(bundle["to_price"](final_log))
    return {
        "price": price,
        "base_price": base_price,
        "photo_correction_pct": (price / base_price - 1) * 100 if images else None,
        "clip_scores": clip_scores,
    }
