# Curator — Orchestration Playbook

This folder runs the **photo-curation** skill ([SKILL.md](SKILL.md)) as an automated,
multi-agent batch pipeline. This file is the runbook the orchestrating agent follows.
Read [SKILL.md](SKILL.md) for the *methodology*; this file is the *operational flow*.

> **Role of this agent = orchestrator.** You run intake once, fan work out to
> sub-agents (one per image batch), then do the single combining/sequencing pass.
> You do NOT analyze every image yourself — the sub-agents do that in parallel.

---

## Trigger

Run this flow whenever the user invokes the `photo-curation` skill, or says anything
like "curate the prepped images", "run the curation batch", "sort/group these photos".

If `work/manifest.json` does **not** exist yet, the images haven't been prepped.
Stop and tell the user to run the prep step (see [setup.md](setup.md)):

```bash
python3 curator/scripts/prep_images.py --input <their photo folder>
```

Do not try to analyze raw originals directly — always work from the prepped batches.

---

## The five steps

### Step 0 — Read the manifest
Load `work/manifest.json`. It lists every batch (`id`, `dir`, `images`) and the total
count. This is your work list.

### Step 1 — Intake (Phase 1 of the skill), interactive only
Decide using the skill's decision rule:
- If `work/curation_brief.json` already exists → use it, skip questions.
- Else if you're in an interactive chat → ask the six intake questions from
  [SKILL.md](SKILL.md) §Phase 1 (a grouped `AskUserQuestion` is ideal), then write the
  answers to `work/curation_brief.json` (schema in `templates/curation_brief.example.json`).
- Else (headless, no brief) → apply the documented defaults, and note the assumptions
  in the final output. Never stall waiting for input that can't come.

Restate the brief back to the user for a quick confirm before fanning out.

### Step 2 — Fan out: one sub-agent per batch (Layers 1–2, parallel)
For **each** batch in the manifest, spawn a sub-agent with the `Agent` tool
(`subagent_type: "general-purpose"`). Dispatch them in parallel — issue multiple
`Agent` calls in a single message, or use `run_in_background: true` for large sets.

Give every sub-agent the **same** `curation_brief` plus its own batch. Use this prompt
template (fill the {braces}):

```
You are a photo-analysis sub-agent in a curation pipeline. Do NOT ask questions.

Curation brief (judge every image through this audience's eyes):
{paste the full curation_brief JSON}

Your batch: {batch_id}. The images are in: curator/{batch_dir}
Image files: {comma-separated image filenames}

For EACH image:
- Use the Read tool on the image file to view it.
- Produce one Layer-1 metadata object exactly per the schema in
  curator/SKILL.md §Layer 1 (orientation, subject, mood, color_palette, lighting,
  composition, scores{emotional_resonance, craft, story_contribution}, role_candidate,
  near_duplicates, notes). Score 1-10 as the brief's target_audience would, judging
  emotional resonance / craft / story contribution — not technical perfection.
- Flag near-duplicates by image_id where you see them within this batch.

Write the result as a JSON list of those objects to:
  curator/work/metadata/{batch_id}.json
Then reply with a one-line summary (count + any standout images). Return only that.
```

Wait for all sub-agents to finish. Each must leave a `work/metadata/<batch_id>.json`.

### Step 3 — Combine
Run the deterministic merge + validation:
```bash
python3 curator/scripts/combine_metadata.py
```
This writes `work/all_metadata.json` and flags duplicates / malformed objects. If it
reports problems, re-dispatch just the affected batch before continuing.

### Step 4 — Curate (Layers 3–5), single reasoning pass — you do this yourself
Now read `work/all_metadata.json` and do the whole-pool reasoning the skill describes.
This step is NOT parallelizable — it needs to see every image at once:
- **Layer 2 funnel** across the full pool — cut ruthlessly (≈10–15 per gallery),
  honor `must_include` / `exclude`, drop near-duplicates and off-brand frames.
- **Layer 3** — pick the grouping axis from the brief, form conceptual groups
  (not just "same color"), keep groups ~7–10 images.
- **Layer 4** — sequence each group: pace hero/quiet, strong open + close, watch
  adjacency, vary orientation/color. Tune ratio to `intended_feeling`.
- **Layer 5** — assemble one featured/homepage set (8–15) pulled across all galleries.

### Step 5 — Write outputs
Write both:
- `output/curation-plan.md` — the human-readable plan in the exact format from
  [SKILL.md](SKILL.md) §Output Format (Featured set, Galleries, Cut list, Assumptions).
- `output/curation.json` — machine-readable, in **exactly this schema** (the presentation
  builder in Step 6 and a future `/lib/gallery-data.ts` both read it):

```json
{
  "title": "Curation Plan — fine art, for collectors and curators",
  "featured": [
    { "image_id": "img_012.jpg", "role": "hero", "reason": "Strong opener — distinctive light" }
  ],
  "galleries": [
    { "name": "STILLNESS", "axis": "mood", "rationale": "Quiet interiors where light does the work.",
      "sequence": [
        { "image_id": "img_004.jpg", "role": "hero",  "note": "opens cold" },
        { "image_id": "img_009.jpg", "role": "quiet", "note": "pairs with img_004 — echoes the window line" }
      ] }
  ],
  "cut": [ { "image_id": "img_077.jpg", "reason": "near-duplicate of img_009" } ],
  "assumptions": [ "primary_axis defaulted to genre" ]
}
```
`role` is one of `hero | quiet | connector` (anything not "hero" renders half-width).
Use the `image_id`s exactly as they appear in the manifest.

### Step 6 — Build the visual presentation (HTML + PDF)
So the photographer can actually *see* the grouping and sequence — and download a PDF —
generate the presentation from `curation.json`:
```bash
python3 curator/scripts/build_presentation.py
```
This reads `output/curation.json` + the prepped images and writes:
- `output/presentation.html` — self-contained: **both the images and the PDF are embedded**,
  so the page opens anywhere and its top **Download-PDF button** works even if the file is
  moved or shared on its own. Auto-opens in Google Chrome when the build finishes.
- `output/curation.pdf` — the same catalogue, print-designed, for download.

Hero images render full-width and quiet ones half-width, so the page visually conveys
the pacing. If `curation.json` isn't valid against the Step-5 schema the builder will
flag missing images — fix the JSON and re-run; it's safe to re-run any time.

**The presentation's design comes from the frontend-design skill** (project root
[../SKILL.md](../SKILL.md)). The current direction is an *exhibition catalogue* (warm
paper, Fraunces display + archival mono labels, restrained oxblood accent, film-grain
atmosphere, staggered fade-up, a header with descriptive text + the Download button).
The skill's principles are baked into `build_presentation.py`'s template. **If you restyle
or regenerate this page, re-read [../SKILL.md](../SKILL.md) first and commit to a clear,
distinctive aesthetic** — never let it drift back to generic defaults. The page must stay
image-first (the photos are the subject, the chrome is the frame). No Chrome DevTools MCP
is required: the script opens the page by launching Google Chrome directly.

Then give the user a short summary: how many images in, how many kept, the gallery
names, and where the four output files are (`curation-plan.md`, `curation.json`,
`presentation.html`, `curation.pdf`).

---

## Rules for this pipeline

- **Sub-agents never ask questions.** All choices live in the brief; pass it verbatim.
- **image_id is the contract.** Every step refers to images by the ids prep assigned
  (`work/id_map.csv` maps them back to originals). Never rename mid-flow.
- **Orchestrator owns Layers 3–5.** Grouping and sequencing require the whole pool, so
  they happen once, here — not inside the per-batch sub-agents.
- **Idempotent.** Re-running is safe: prep overwrites `work/`, and you can re-dispatch a
  single batch by re-running just that one sub-agent.
- **These are analysis-grade images.** The prepped JPEGs in `work/` are downscaled for
  the vision pass only. The final site uses full-res `.webp` exports of the *chosen*
  images (see the project-root CLAUDE.md) — curation decides *which* and *in what order*.

## Layout

```
curator/
  SKILL.md                     # methodology (the "what / why")
  CLAUDE.md                    # this runbook (the "how it executes")
  setup.md                     # one-time setup + how to kick it off
  scripts/
    prep_images.py             # resize + batch + manifest (run by the user, before curation)
    combine_metadata.py        # merge sub-agent outputs (run by orchestrator, Step 3)
    build_presentation.py      # HTML + PDF from curation.json (orchestrator, Step 6)
  templates/
    curation_brief.example.json
  work/                        # generated; the pipeline's scratch space
    manifest.json              # batch list (Step 0 reads this)
    id_map.csv                 # image_id -> original filename
    batches/batch_NN/          # prepped images the sub-agents read
    metadata/batch_NN.json     # sub-agent Layer-1 output (Step 2 writes)
    all_metadata.json          # combined pool (Step 3 writes)
  output/
    curation-plan.md           # final human-readable plan
    curation.json              # final machine-readable plan
    presentation.html          # visual gallery the photographer views (Step 6)
    curation.pdf               # downloadable version (Step 6)
```
