#!/usr/bin/env python3
"""
prep_images.py — Prepare a folder of original photos for the photo-curation pipeline.

What it does (all deterministic, no AI, no network):
  1. Finds every image in --input.
  2. Gives each a stable id (img_001.jpg, img_002.jpg, ...) so every later
     step — metadata, cut list, final sequence — can refer back to it.
  3. Resizes + converts to a vision-friendly JPEG (long edge ~1280px, quality 80)
     using macOS's built-in `sips`. Originals are never touched.
  4. Splits the prepped images into batch folders for the sub-agents.
  5. Writes work/manifest.json (what the orchestrator reads) and work/id_map.csv
     (so you can trace any id back to its original filename).

Why downscale: the curation agent only needs to *recognize* each photo to judge
subject / mood / light / composition. Print-resolution files just make the batch
slower and more expensive. Keep your originals — you re-export the chosen ones at
full quality once curation picks the winners.

Usage:
  python3 curator/scripts/prep_images.py --input ~/Downloads/my_shoot
  python3 curator/scripts/prep_images.py --input ./raw --batch-size 15 --long-edge 1024

Requires: macOS (uses /usr/bin/sips). No pip installs needed.
"""

import argparse
import csv
import datetime
import json
import os
import subprocess
import sys

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".tif", ".tiff"}


def find_images(input_dir):
    """Return image paths in stable, human-sorted order."""
    files = []
    for name in os.listdir(input_dir):
        path = os.path.join(input_dir, name)
        if os.path.isfile(path) and os.path.splitext(name)[1].lower() in IMAGE_EXTS:
            files.append(path)
    # Sort case-insensitively so ordering is predictable run-to-run.
    return sorted(files, key=lambda p: os.path.basename(p).lower())


def get_dimensions(path):
    """Return (width, height) via sips, or (None, None) if it can't be read."""
    try:
        out = subprocess.check_output(
            ["sips", "-g", "pixelWidth", "-g", "pixelHeight", path],
            stderr=subprocess.DEVNULL,
        ).decode()
    except subprocess.CalledProcessError:
        return None, None
    w = h = None
    for line in out.splitlines():
        line = line.strip()
        if line.startswith("pixelWidth:"):
            w = int(line.split(":")[1])
        elif line.startswith("pixelHeight:"):
            h = int(line.split(":")[1])
    return w, h


def convert(src, dst, long_edge, quality):
    """Resize (never upscale) + convert to JPEG. Returns True on success."""
    w, h = get_dimensions(src)
    target = long_edge
    if w and h:
        target = min(long_edge, max(w, h))  # don't upscale small originals
    cmd = [
        "sips",
        "-Z", str(target),                       # cap the longest side, keep aspect ratio
        "-s", "format", "jpeg",
        "-s", "formatOptions", str(quality),     # JPEG quality 0-100
        src,
        "--out", dst,
    ]
    result = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    if result.returncode != 0:
        sys.stderr.write(f"  ! sips failed on {os.path.basename(src)}: "
                         f"{result.stderr.decode().strip()}\n")
        return False
    return True


def main():
    ap = argparse.ArgumentParser(description="Prep + batch photos for curation.")
    ap.add_argument("--input", required=True, help="Folder of original images.")
    ap.add_argument("--out", default=os.path.join("curator", "work"),
                    help="Output root (default: curator/work).")
    ap.add_argument("--long-edge", type=int, default=1280,
                    help="Max length of the longest side in px (default: 1280).")
    ap.add_argument("--quality", type=int, default=80,
                    help="JPEG quality 0-100 (default: 80).")
    ap.add_argument("--batch-size", type=int, default=20,
                    help="Images per sub-agent batch (default: 20).")
    ap.add_argument("--prefix", default="img", help="ID prefix (default: img).")
    args = ap.parse_args()

    input_dir = os.path.expanduser(args.input)
    if not os.path.isdir(input_dir):
        sys.exit(f"Input folder not found: {input_dir}")

    images = find_images(input_dir)
    if not images:
        sys.exit(f"No images found in {input_dir} "
                 f"(looked for: {', '.join(sorted(IMAGE_EXTS))})")

    out_root = os.path.expanduser(args.out)
    batches_root = os.path.join(out_root, "batches")
    os.makedirs(batches_root, exist_ok=True)
    os.makedirs(os.path.join(out_root, "metadata"), exist_ok=True)

    width = max(3, len(str(len(images))))  # zero-pad ids: img_001 vs img_0001
    id_map = []          # (image_id, original_filename)
    batches = []
    print(f"Prepping {len(images)} images "
          f"(long edge {args.long_edge}px, q{args.quality}, "
          f"{args.batch_size}/batch)...")

    for i, src in enumerate(images):
        batch_idx = i // args.batch_size
        batch_id = f"batch_{batch_idx + 1:02d}"
        batch_dir = os.path.join(batches_root, batch_id)
        os.makedirs(batch_dir, exist_ok=True)

        image_id = f"{args.prefix}_{i + 1:0{width}d}.jpg"
        dst = os.path.join(batch_dir, image_id)

        ok = convert(src, dst, args.long_edge, args.quality)
        if not ok:
            continue

        id_map.append((image_id, os.path.basename(src)))
        if not batches or batches[-1]["id"] != batch_id:
            # Store paths relative to the curator/ folder so the agent can resolve them.
            batches.append({"id": batch_id,
                            "dir": os.path.join("work", "batches", batch_id),
                            "images": []})
        batches[-1]["images"].append(image_id)
        if (i + 1) % 10 == 0 or i + 1 == len(images):
            print(f"  {i + 1}/{len(images)}")

    manifest = {
        "created": datetime.datetime.now().isoformat(timespec="seconds"),
        "input_dir": input_dir,
        "spec": {"long_edge": args.long_edge, "format": "jpeg", "quality": args.quality},
        "batch_size": args.batch_size,
        "total_images": len(id_map),
        "batches": batches,
    }
    with open(os.path.join(out_root, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)

    with open(os.path.join(out_root, "id_map.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["image_id", "original_filename"])
        w.writerows(id_map)

    print(f"\nDone. {len(id_map)} images in {len(batches)} batches.")
    print(f"  Manifest: {os.path.join(out_root, 'manifest.json')}")
    print(f"  ID map:   {os.path.join(out_root, 'id_map.csv')}")
    print("\nNext: open Claude Code in this project and run the photo-curation skill,")
    print("or just say: \"curate the prepped images\".")


if __name__ == "__main__":
    main()
