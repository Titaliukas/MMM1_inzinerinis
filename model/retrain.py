# coding: utf-8
"""Retrains the models by running the code cells of miskas.ipynb unchanged, timing each step.

Only two things differ from the notebook: the pip install cell is skipped and the photo
folder path comes from the command line. Run embed_photos.py first, with the same work folder.

    python retrain.py <properties.csv> <images_folder> <work_folder>

The new .pkl files, result tables and timings are written to the work folder.
"""

import json
import os
import shutil
import sys
import time

import matplotlib

matplotlib.use("Agg")

# Notebook cell numbers, grouped into the steps that are timed.
STEPS = {
    "data preparation": [1, 2, 3, 4, 5, 6],
    "photo features (cached)": [7, 8, 9, 10],
    "decision tree: parameter search": [11, 12, 13, 14, 15],
    "decision tree: photo model and checks": [16, 17, 18, 19],
    "random forest: parameter search": [21, 22, 23],
    "random forest: final fit and save": [24, 26, 27],
    "random forest: photo model": [28, 29],
    "save forest with photo model": [31],
}


def main():
    csv_path, img_path, work = (os.path.abspath(a) for a in sys.argv[1:4])
    notebook_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "miskas.ipynb")
    with open(notebook_path, encoding="utf-8") as f:
        cells = json.load(f)["cells"]

    os.makedirs(work, exist_ok=True)
    if not os.path.exists(os.path.join(work, "img_emb.npy")):
        sys.exit("img_emb.npy is missing from the work folder: run embed_photos.py first.")
    shutil.copy(csv_path, os.path.join(work, "properties.csv"))
    os.chdir(work)

    # The cells run in this module's namespace so that the classes they define are
    # pickled by value, both for the parallel forest and in the saved model.
    namespace = globals()
    times = {}
    for step, numbers in STEPS.items():
        start = time.time()
        for number in numbers:
            source = "".join(cells[number]["source"])
            source = source.replace('"images/images"', repr(img_path))
            exec(compile(source, f"cell_{number}", "exec"), namespace)
        times[step] = round(time.time() - start, 1)
        print(f"== {step}: {times[step]} s", flush=True)
        with open("train_times.json", "w", encoding="utf-8") as f:
            json.dump(times, f, indent=2)

    for name, table in [
        ("results_tree_photos", namespace["res_system"]),
        ("results_models", namespace["res_cmp"]),
        ("results_forest_photos", namespace["res_rf_photo"]),
    ]:
        table.round(4).to_csv(f"{name}.csv")
        print(f"\n{name}\n{table.round(2).to_string()}")
    print("\nBest forest (trees, depth, leaf):", namespace["best_rf_key"])
    print("Total:", round(sum(times.values()) / 60, 1), "min")


if __name__ == "__main__":
    main()
