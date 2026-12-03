# coding: utf-8
"""CLIP features for every property photo folder, in the img_emb.npy format used by miskas.ipynb.

One vector per property: the mean of its L2-normalised photo embeddings. Progress is saved
regularly, so an interrupted run continues where it stopped.

    python embed_photos.py <images_folder> <output_folder> [--limit N]
"""

import argparse
import json
import os
import time

import numpy as np
import torch
from PIL import Image
from torch.utils.data import DataLoader, Dataset
from transformers import CLIPImageProcessor, CLIPModel

CLIP_NAME = "openai/clip-vit-base-patch32"
SAVE_EVERY = 500  # properties


class Photos(Dataset):
    def __init__(self, items):
        self.items = items

    def __len__(self):
        return len(self.items)

    def __getitem__(self, i):
        ref, path, is_last = self.items[i]
        if not hasattr(self, "processor"):
            self.processor = CLIPImageProcessor.from_pretrained(CLIP_NAME)
        try:
            with Image.open(path) as img:
                pixels = self.processor(images=img.convert("RGB"), return_tensors="pt")
            return ref, path, is_last, pixels["pixel_values"][0]
        except (OSError, ValueError, Image.DecompressionBombError):
            return ref, path, is_last, None


def collate(batch):
    return batch


def list_photos(img_dir, done):
    items = []
    for ref in sorted(os.listdir(img_dir)):
        folder = os.path.join(img_dir, ref)
        if ref in done or not os.path.isdir(folder):
            continue
        files = sorted(
            f for f in os.listdir(folder) if f.lower().endswith((".jpg", ".jpeg", ".png"))
        )
        items += [(ref, os.path.join(folder, f), k == len(files) - 1) for k, f in enumerate(files)]
    return items


def save(out_dir, embeddings, stats):
    tmp = os.path.join(out_dir, "img_emb.tmp.npy")
    np.save(tmp, embeddings)
    os.replace(tmp, os.path.join(out_dir, "img_emb.npy"))
    with open(os.path.join(out_dir, "embed_stats.json"), "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("images")
    parser.add_argument("out")
    parser.add_argument("--limit", type=int, help="only the first N photos (for a trial run)")
    parser.add_argument("--workers", type=int, default=8)
    parser.add_argument("--batch", type=int, default=128)
    args = parser.parse_args()
    os.makedirs(args.out, exist_ok=True)

    cache = os.path.join(args.out, "img_emb.npy")
    stats_path = os.path.join(args.out, "embed_stats.json")
    embeddings = np.load(cache, allow_pickle=True).item() if os.path.exists(cache) else {}
    stats = {"seconds": 0.0, "photos": 0, "unreadable": []}
    if os.path.exists(stats_path):
        with open(stats_path, encoding="utf-8") as f:
            stats = json.load(f)

    items = list_photos(args.images, set(embeddings))[: args.limit]
    print(f"{len(embeddings)} properties cached, {len(items)} photos to process", flush=True)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = CLIPModel.from_pretrained(CLIP_NAME).eval().to(device)
    loader = DataLoader(
        Photos(items), batch_size=args.batch, num_workers=args.workers, collate_fn=collate
    )

    sums, counts = {}, {}
    seen, finished = 0, 0
    start, before = time.time(), stats["seconds"]
    for batch in loader:
        good = [b for b in batch if b[3] is not None]
        if good:
            pixels = torch.stack([b[3] for b in good]).to(device)
            with torch.no_grad():
                out = model.get_image_features(pixel_values=pixels)
            emb = out if torch.is_tensor(out) else out.pooler_output
            emb = (emb / emb.norm(dim=-1, keepdim=True)).cpu().numpy()
            for (ref, *_), vector in zip(good, emb):
                sums[ref] = sums.get(ref, 0) + vector
                counts[ref] = counts.get(ref, 0) + 1
        stats["unreadable"] += [b[1] for b in batch if b[3] is None]
        stats["photos"] += len(good)
        seen += len(batch)
        # Photos arrive in order, so a property is complete once its last file has passed.
        for ref, _, is_last, _ in batch:
            if is_last and ref in counts:
                embeddings[ref] = sums.pop(ref) / counts.pop(ref)
                finished += 1
                if finished % SAVE_EVERY == 0:
                    stats["seconds"] = before + time.time() - start
                    save(args.out, embeddings, stats)
                    rate = seen / (time.time() - start)
                    left = (len(items) - seen) / rate / 60
                    print(f"{seen}/{len(items)} photos, {rate:.0f}/s, {left:.0f} min left", flush=True)

    stats["seconds"] = before + time.time() - start
    save(args.out, embeddings, stats)
    print(
        f"Done: {len(embeddings)} properties, {stats['photos']} photos, "
        f"{len(stats['unreadable'])} unreadable, {stats['seconds'] / 60:.1f} min"
    )


if __name__ == "__main__":
    main()
