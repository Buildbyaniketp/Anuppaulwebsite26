#!/usr/bin/env python3
"""
combine_metadata.py — Merge the per-batch metadata the sub-agents produce into one
flat list for the orchestrator's Layer 3-5 reasoning pass, and sanity-check it.

Each sub-agent writes curator/work/metadata/<batch_id>.json. That file is either:
  - a JSON list of Layer-1 image objects, or
  - a JSON object like {"images": [ ... ]}.

This script concatenates them all into work/all_metadata.json and reports:
  - total images, per-batch counts
  - any duplicate image_ids
  - any objects missing required fields (image_id, scores)

Usage:
  python3 curator/scripts/combine_metadata.py
  python3 curator/scripts/combine_metadata.py --work curator/work
"""

import argparse
import json
import os
import sys

REQUIRED = ["image_id", "scores"]


def load_objects(path):
    with open(path) as f:
        data = json.load(f)
    if isinstance(data, dict) and "images" in data:
        data = data["images"]
    if not isinstance(data, list):
        raise ValueError(f"{path}: expected a list (or {{'images': [...]}}), "
                         f"got {type(data).__name__}")
    return data


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default=os.path.join("curator", "work"),
                    help="Work root containing metadata/ (default: curator/work).")
    args = ap.parse_args()

    meta_dir = os.path.join(args.work, "metadata")
    if not os.path.isdir(meta_dir):
        sys.exit(f"No metadata folder at {meta_dir}. Have the sub-agents run yet?")

    files = sorted(f for f in os.listdir(meta_dir) if f.endswith(".json"))
    if not files:
        sys.exit(f"No .json files in {meta_dir}.")

    all_objs = []
    print("Combining metadata:")
    for fn in files:
        objs = load_objects(os.path.join(meta_dir, fn))
        print(f"  {fn}: {len(objs)} images")
        all_objs.extend(objs)

    # Validation
    seen, dupes, incomplete = set(), [], []
    for o in all_objs:
        if not isinstance(o, dict):
            continue
        iid = o.get("image_id")
        if iid in seen:
            dupes.append(iid)
        seen.add(iid)
        if any(k not in o for k in REQUIRED):
            incomplete.append(iid or "<no id>")

    out_path = os.path.join(args.work, "all_metadata.json")
    with open(out_path, "w") as f:
        json.dump(all_objs, f, indent=2)

    print(f"\nTotal: {len(all_objs)} images -> {out_path}")
    if dupes:
        print(f"  ! duplicate image_ids: {sorted(set(dupes))}")
    if incomplete:
        print(f"  ! missing {REQUIRED} on: {incomplete}")
    if not dupes and not incomplete:
        print("  All objects look well-formed. Ready for Layers 3-5.")


if __name__ == "__main__":
    main()
