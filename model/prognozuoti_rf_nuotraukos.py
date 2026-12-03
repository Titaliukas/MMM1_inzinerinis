# coding: utf-8
# Kainos prognozė vienam originalaus formato įrašui (su nuotraukomis arba be jų) be apmokymo.
# Reikia failo rf_nuotr_model.pkl (sukuria miskas_su_nuotraukomis.py, In[77]) ir įdiegtų
# numpy, pandas, scikit-learn, cloudpickle; su nuotraukomis – dar torch, transformers, pillow.
# Naudojimas:  python prognozuoti_rf_nuotr.py [nuotraukų_aplankas]
import os
import pickle
import sys

import numpy as np

with open("rf_nuotr_model.pkl", "rb") as f:
    B = pickle.load(f)

_clip = {}


def _load_clip():
    """CLIP modelis ir tekstų vektoriai įkeliami tik tada, kai prireikia nuotraukų."""
    if not _clip:
        import torch
        from transformers import CLIPModel, CLIPProcessor
        model = CLIPModel.from_pretrained(B["clip_name"]).eval()
        proc = CLIPProcessor.from_pretrained(B["clip_name"])
        texts = [t for pair in B["prompt_pairs"].values() for t in pair]
        with torch.no_grad():
            out = model.get_text_features(**proc(text=texts, return_tensors="pt", padding=True))
        txt = out if torch.is_tensor(out) else out.pooler_output
        _clip.update(torch=torch, model=model, proc=proc, txt=txt / txt.norm(dim=-1, keepdim=True))
    return _clip


def photo_features(photos):
    """Tas pats kaip MODEL.py embed_images + clip_scores: 5 nuotraukų požymiai."""
    from PIL import Image
    c = _load_clip()
    torch = c["torch"]
    imgs = [Image.open(p).convert("RGB") if isinstance(p, (str, os.PathLike)) else p.convert("RGB")
            for p in photos]
    with torch.no_grad():
        out = c["model"].get_image_features(**c["proc"](images=imgs, return_tensors="pt"))
    emb = out if torch.is_tensor(out) else out.pooler_output
    emb = emb / emb.norm(dim=-1, keepdim=True)
    x = emb.mean(dim=0, keepdim=True)
    x = x / x.norm(dim=-1, keepdim=True)
    with torch.no_grad():
        lg = c["model"].logit_scale.exp() * (x @ c["txt"].T)
    lg = lg.view(len(B["prompt_pairs"]), 2)
    return (lg[:, 0] - lg[:, 1]).numpy().reshape(1, -1)


def predict_price(rec, photos=None):
    p = B["model"].predict(B["preprocess"](rec))[0]
    if photos:
        lo, hi = B["corr"]
        p = p + float(np.clip(B["photo_model"].predict(photo_features(photos))[0], lo, hi))
    return float(B["to_price"](p))


if __name__ == "__main__":
    example = {"location": "Estepona, Costa del Sol", "title": "3 Bedroom Apartment",
               "bedrooms": 3, "bathrooms": 2, "indoor_sqm": 120, "outdoor_sqm": None,
               "features": "Close to Town|Communal Pool|Sea Views|Lift|Fully Fitted Kitchen"}
    print("Be nuotraukų:", round(predict_price(example)), "EUR")
    if len(sys.argv) > 1:
        folder = sys.argv[1]
        photos = [os.path.join(folder, f) for f in sorted(os.listdir(folder))
                  if f.lower().endswith((".jpg", ".jpeg", ".png"))]
        print("Su nuotraukomis:", round(predict_price(example, photos)), "EUR")
