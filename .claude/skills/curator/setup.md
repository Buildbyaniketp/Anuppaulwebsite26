# Photo Curation — Setup & Run Guide

This turns a pile of photos into a tightly-edited, sequenced set of galleries using a
multi-agent batch process. You prep the images once; the agent and its sub-agents do
the rest.

**No installs required.** The prep script uses macOS's built-in `sips` and `jq` — both
already on your machine. Python 3 (also built in) runs the scripts.

---

## The flow at a glance

```
  your photos                                          two output files
  (Drive or disk)                                      you can act on
        │                                                     ▲
        ▼                                                     │
  1. prep_images.py ──► work/batches + manifest               │
        │                                                     │
        ▼                                                     │
  2. run the skill  ──► orchestrator does intake (6 questions)│
        │                                                     │
        ▼                                                     │
  3. sub-agents      ──► one per batch, analyze images  ──────┤  output/curation-plan.md
     (parallel)          (Layers 1-2 → work/metadata)         │  output/curation.json
        │                                                     │
        ▼                                                     │
  4. orchestrator    ──► combine + group + sequence  ─────────┘
                         (Layers 3-5)
```

You run step 1. Everything from step 2 on is automatic once you start the skill.

---

## Step 1 — Get the images onto disk

### If your photos are in Google Drive
Pick whichever is easier:

- **Manual (simplest):** in Drive, select the folder → **Download** (Drive zips it) →
  unzip somewhere like `~/Downloads/my_shoot`.
- **Via Claude:** the Google Drive connector is available in this project. Just ask —
  e.g. *"download the images from my Drive folder 'Spring Shoot' into curator/incoming"* —
  and the agent will pull them down for you.

### Image spec — don't over-think it
Upload/keep originals at a reasonable size; the prep script downscales them anyway. The
agent only needs to *recognize* each photo (subject, mood, light, composition), not
print it. The script targets **~1280px on the long edge, JPEG, quality 80** — small and
fast, plenty for analysis. **Keep your full-res originals** elsewhere: curation only
decides *which* photos and *in what order*; you re-export the winners at full quality for
the actual site later.

Supported inputs: `.jpg .jpeg .png .webp .heic .tif .tiff` (iPhone HEIC is fine).

## Step 2 — Prep + batch

From the project root:

```bash
python3 curator/scripts/prep_images.py --input ~/Downloads/my_shoot
```

Useful options:

| Flag | Default | What it does |
|------|---------|--------------|
| `--input` | (required) | Folder of original images |
| `--batch-size` | `20` | Images per sub-agent. Lower it (10–15) if you have very many |
| `--long-edge` | `1280` | Max px on the longest side |
| `--quality` | `80` | JPEG quality 0–100 |

This creates `curator/work/` with:
- `manifest.json` — the batch list the orchestrator reads
- `batches/batch_01/…` — the prepped images each sub-agent will look at
- `id_map.csv` — maps each `img_001.jpg` id back to your original filename

## Step 3 — Run the curation

In Claude Code, in this project, do **one** of:

- Invoke the skill: **`/photo-curation`**, or
- Just say: **"curate the prepped images"**

The orchestrator will:
1. Ask you ~6 short questions (photographer type, audience, how to group, number of
   sections, range of work, intended feeling) and restate them as a brief to confirm.
   *(Skip this by writing your answers into `curator/work/curation_brief.json` first —
   copy `templates/curation_brief.example.json`.)*
2. Fan out one sub-agent per batch to analyze the images in parallel.
3. Combine the results, then group and sequence the whole pool.

## Step 4 — Read the results

Four files land in `curator/output/`:

- **`presentation.html`** — the visual one; it opens in Chrome automatically when the run
  finishes. A designed *exhibition-catalogue* page (built with the **frontend-design**
  skill) showing the featured set and every gallery in final sequence, with the actual
  photos. Hero images run full-width and quiet ones half-width, so you can read the pacing
  at a glance. At the top there's a short note and a **Download PDF** button — the PDF is
  embedded in the page, so that button works even if you move or share the HTML on its own.
- **`curation.pdf`** — the same catalogue as a downloadable/printable PDF to share.
- **`curation-plan.md`** — human-readable text: featured set, each gallery's rationale +
  sequence, the cut list, and any assumptions made.
- **`curation.json`** — machine-readable: featured list + each gallery's ordered image
  ids. This can drive `/lib/gallery-data.ts` to build the actual site pages.

Trace any id back to its original with `curator/work/id_map.csv`.

---

## Re-running / troubleshooting

- **"manifest.json not found"** → you haven't run Step 2 yet.
- **Want to redo prep** → just run `prep_images.py` again; it overwrites `work/batches`
  and the manifest.
- **One batch came back malformed** → `combine_metadata.py` flags it; the orchestrator
  can re-dispatch just that batch.
- **Too slow / too many images** → lower `--batch-size`, or prep a subset folder first.
- **Change the brief** → edit `curator/work/curation_brief.json` and re-run the skill;
  intake is skipped when that file exists.

For how the pipeline executes internally, see [CLAUDE.md](CLAUDE.md). For the curation
philosophy and scoring rules, see [SKILL.md](SKILL.md).
