#!/usr/bin/env python3
"""
prep_local.py — Ingest a LOCAL folder of already-sized photos into the curation
pipeline WITHOUT resizing.

Same outputs as prep_images.py (work/manifest.json, work/id_map.csv,
work/batches/batch_NN/img_NNNN.jpg) so combine + build steps work unchanged —
but it just COPIES each file (no sips, no downscale) and it RECURSES sub-folders,
which the stock prep does not.

Use when the images are already prepped/resized and may sit in sub-folders.

Usage:
  # test pass — evenly sample ~125 of the pool:
  python3 scripts/prep_local.py --input "/path/to/Images" --sample 125 --batch-size 25
  # full run — everything:
  python3 scripts/prep_local.py --input "/path/to/Images" --batch-size 30
"""

import argparse
import csv
import datetime
import json
import os
import shutil
import sys

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".tif", ".tiff"}
CURATOR_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def find_images(input_dir):
    """Every image under input_dir (recursive), stable human-sorted by relative path."""
    found = []
    for root, _dirs, names in os.walk(input_dir):
        for name in names:
            if os.path.splitext(name)[1].lower() in IMAGE_EXTS:
                full = os.path.join(root, name)
                rel = os.path.relpath(full, input_dir)
                found.append((rel, full))
    return sorted(found, key=lambda t: t[0].lower())


def evenly_sample(items, n):
    """Return ~n items evenly spaced across the list (keeps folder proportions)."""
    if n is None or n >= len(items):
        return items
    step = len(items) / n
    idxs = sorted({int(i * step) for i in range(n)})
    return [items[i] for i in idxs]


def main():
    ap = argparse.ArgumentParser(description="No-resize local ingest for curation.")
    ap.add_argument("--input", required=True, help="Folder of images (recursed).")
    ap.add_argument("--out", default=os.path.join(CURATOR_DIR, "work"),
                    help="Output root (default: <curator>/work).")
    ap.add_argument("--sample", type=int, default=None,
                    help="Evenly sample ~N images (for a test pass). Omit = all.")
    ap.add_argument("--batch-size", type=int, default=25, help="Images per batch.")
    ap.add_argument("--prefix", default="img", help="ID prefix (default: img).")
    args = ap.parse_args()

    input_dir = os.path.expanduser(args.input)
    if not os.path.isdir(input_dir):
        sys.exit(f"Input folder not found: {input_dir}")

    all_images = find_images(input_dir)
    if not all_images:
        sys.exit(f"No images found under {input_dir}")
    images = evenly_sample(all_images, args.sample)

    out_root = os.path.expanduser(args.out)
    batches_root = os.path.join(out_root, "batches")
    # Clean prior batches/metadata so re-runs don't mix pools.
    if os.path.isdir(batches_root):
        shutil.rmtree(batches_root)
    meta_dir = os.path.join(out_root, "metadata")
    if os.path.isdir(meta_dir):
        shutil.rmtree(meta_dir)
    os.makedirs(batches_root, exist_ok=True)
    os.makedirs(meta_dir, exist_ok=True)

    width = max(3, len(str(len(images))))
    id_map, batches = [], []
    print(f"Ingesting {len(images)} of {len(all_images)} images "
          f"(no resize, {args.batch_size}/batch)...")

    for i, (rel, src) in enumerate(images):
        batch_id = f"batch_{i // args.batch_size + 1:02d}"
        batch_dir = os.path.join(batches_root, batch_id)
        os.makedirs(batch_dir, exist_ok=True)

        image_id = f"{args.prefix}_{i + 1:0{width}d}.jpg"
        shutil.copy2(src, os.path.join(batch_dir, image_id))

        id_map.append((image_id, rel))
        if not batches or batches[-1]["id"] != batch_id:
            batches.append({"id": batch_id,
                            "dir": os.path.join("work", "batches", batch_id),
                            "images": []})
        batches[-1]["images"].append(image_id)

    manifest = {
        "created": datetime.datetime.now().isoformat(timespec="seconds"),
        "input_dir": input_dir,
        "spec": {"resize": False, "note": "copied as-is (already prepped)"},
        "batch_size": args.batch_size,
        "total_images": len(id_map),
        "sampled_from": len(all_images),
        "batches": batches,
    }
    with open(os.path.join(out_root, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    with open(os.path.join(out_root, "id_map.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["image_id", "original_filename"])
        w.writerows(id_map)

    print(f"Done. {len(id_map)} images in {len(batches)} batches -> {out_root}")


if __name__ == "__main__":
    main()
