---
name: photo-curation
description: Curate, group, and sequence a pool of photographs into engaging, publication-quality galleries for a photographer's portfolio or website. Use this skill whenever the user wants to organize, sort, group, curate, sequence, or "make sense of" a collection of photos or images — especially for a photographer's website, portfolio, exhibition, photo book, or gallery. Trigger it when the user points at a folder, drive, or batch of images and wants them turned into structured galleries, even if they don't say the word "curate." Also use it when building or designing a photographer's site and the image organization needs to be decided.
---

# Photo Curation

Turn a large, unordered pool of photographs into a small number of tightly-edited, well-sequenced galleries that a real gallery curator or photo-book editor would be proud of.

This skill encodes how professional curators, photo-book editors (e.g. the Magnum editing process), and magazine picture editors (e.g. National Geographic) actually work. The core pattern they all share:

**Funnel hard → score each image → choose a grouping axis → form groups → sequence with rhythm → pull a best-of.**

The biggest lever is *ruthless reduction*. Professionals routinely cut thousands of frames to a few dozen. A weak image left in a gallery drags down the strong ones around it. When in doubt, cut.

---

## Two-Phase Design (read this first)

A skill file does not execute or ask questions by itself — the agent reading it does. To work both in an interactive chat and in a headless/parallel pipeline, this skill separates **intake** from **execution**.

- **Phase 1 — Intake (interactive only):** Gather the curation parameters from the user. Do this only when running interactively and the parameters were not already supplied.
- **Phase 2 — Execution (works anywhere):** Apply the curation methodology to the images using the parameters. A subagent processing a batch receives the parameters as input and must NOT try to ask questions.

**Decision rule at the start of every run:**

1. If a `curation_brief` (the filled parameter set below) is already provided in the task/context → skip Phase 1 entirely and go straight to Phase 2.
2. Else, if you are in an interactive conversation with a user → run Phase 1 to collect the parameters, then proceed to Phase 2.
3. Else (headless, no brief, no user to ask) → do NOT stall. Apply the documented defaults in the parameter schema, note the assumptions in the output, and proceed to Phase 2.

This conditional is what lets one skill serve both a website-building chat *and* a parallel subagent that analyzes image batches.

---

## Phase 1 — Intake

Ask the user the questions below in plain conversation. Ask only for what's missing — if the user already answered something earlier in the conversation, reuse it rather than re-asking. Keep it to a short, friendly exchange; don't interrogate. One or two grouped messages is plenty.

If a structured question/elicitation UI tool is available, it's fine to use it. If not, plain conversational questions work everywhere and degrade gracefully — always fall back to plain questions.

Collect these six parameters:

1. **Photographer type** — What kind of photography is this? (wedding, portrait, commercial/brand, fine art, documentary/photojournalism, landscape/travel, product, mixed)
2. **Target audience** — Who is this gallery for? (engaged couples, art directors/agencies, collectors/curators, photo editors/publications, general public, prospective portrait clients)
3. **Preferred organization** — Group primarily by **project**, **genre/service**, or **mood/aesthetic**? (Offer the default for their type if they're unsure — see the routing table.)
4. **Number of sections** — How many galleries/sections do they want? (Default 3–5. Fewer is usually better.)
5. **Range of work** — Single tight focus, or multiple distinct niches? (Decides flat vs. nested structure.)
6. **Intended feeling** — What should a visitor feel after viewing? (e.g. calm/contemplative, bold/energetic, intimate, epic, polished/premium.) This tunes the pacing.

Optional but useful if the user volunteers them: images they already know are portfolio-worthy; images or shoots to keep together; anything to exclude outright.

Once gathered, restate the parameters back as a short **curation brief** (the schema below) so the user can confirm or correct before execution.

---

## Parameter Schema (the curation brief)

This is the structured object passed to Phase 2. In a pipeline, the orchestrator fills this once and hands it to every subagent.

```json
{
  "photographer_type": "fine art",
  "target_audience": "collectors and curators",
  "primary_axis": "mood",          // "project" | "genre" | "mood" | "narrative" | "chronological"
  "num_sections": 4,
  "structure": "nested",            // "flat" | "nested"
  "intended_feeling": "contemplative",
  "must_include": [],               // image ids the user flagged as keepers
  "keep_together": [],              // groups of ids that belong in one set
  "exclude": []                     // image ids to drop outright
}
```

**Defaults if a field is unknown (headless with no brief):** `primary_axis` = "genre", `num_sections` = 4, `structure` = "flat", `intended_feeling` = "balanced", and treat audience as "general/prospective client." Always state assumptions made.

---

## Phase 2 — Curation Methodology

Apply these five layers in order. Layers 1–2 can run per-image in parallel batches; layers 3–5 are a single reasoning pass over all the collected metadata.

### Layer 1 — Analyze each image

For every image, extract structured metadata. This is the parallelizable step — a subagent can do a batch and return a list of these objects.

```json
{
  "image_id": "img_042.jpg",
  "orientation": "landscape",      // landscape | portrait | square
  "subject": "portrait",           // primary subject/genre
  "mood": "quiet",                 // dominant feeling
  "color_palette": "warm, muted",
  "lighting": "golden hour",
  "composition": "rule of thirds, negative space",
  "scores": {
    "emotional_resonance": 8,      // does it linger / spark curiosity? (1-10)
    "craft": 7,                    // composition, light, originality (1-10)
    "story_contribution": 9        // does it advance a larger narrative? (1-10)
  },
  "role_candidate": "hero",        // hero | quiet | connector
  "near_duplicates": ["img_107"],
  "notes": "Strong opener — distinctive light"
}
```

**Scoring principle (from how Nat Geo editors actually select):** judge on **emotional resonance, craft, and story contribution** — NOT technical perfection or gear. There is no single "best" look; an image can earn its place on any one axis strongly. Score the three independently rather than collapsing to one number, so a quietly emotional image isn't out-competed by a technically flashy but empty one.

**Judge through the audience's eyes.** Don't score in the abstract — score as the stated `target_audience` would. A collector, an art director, and an engaged couple value different things. The single most useful editing trick the pros use: pretend you are the client/editor and ask which images would stick out for *them*.

**Flag near-duplicates.** Two very similar frames compete and cancel each other. Pick the stronger and demote the other.

### Layer 2 — Funnel (reduce ruthlessly)

Cut hard before grouping. Guidance, not law:

- A candidate pool destined for a portfolio gallery is typically cut to **10–15 images per gallery**, sometimes fewer.
- If a gallery still feels full, remove half. Each gallery should be only the best work.
- Honor `must_include` (keep) and `exclude` (drop) from the brief.
- Drop anything off-brand for the `photographer_type`, however much the photographer likes it.

### Layer 3 — Choose the grouping axis & form groups

Pick the **primary axis** from the brief (or the routing table below), then form groups along it. Layer secondary axes (color, orientation) only as a *within-group* sort, never as the primary logic.

**Critical warning — don't group on the obvious visual axis alone.** Grouping purely by similar colors or repeating shapes is, in the words of working photo-book editors, "too obvious, dull and boring." Aim for a *conceptual* thread (subject, idea, feeling, irony) and let form support it. The strongest groupings combine subject AND form AND mood.

**Group size:** there's a cognitive ceiling — sequences longer than ~7–10 images stop reading as a unit. Keep galleries in that range, each with its own internal beginning and end.

### Layer 4 — Sequence each group (rhythm & pacing)

Ordering within a group matters as much as selection. Rules drawn from photo-book practice:

- **Pacing is the master rule.** You cannot run a wall of "big" images — the viewer goes numb. Deliberately interleave **hero** images with **quiet** ones. There must be moments of rest. Think of it like composing music.
- **Strong open, strong close.** Lead with an arresting image; end on something memorable, not something safe. Never bury the best work or trail off into weak frames.
- **Adjacency is real.** Two images change each other's meaning. Two great images side by side can cancel out; two ordinary ones can lift each other and create a "third thing" between them. Evaluate pairs and triptychs, not just individual rank.
- **Vary the surface.** Avoid runs of the same orientation, near-identical compositions, or repeated color back-to-back — variation creates breathing room.
- **Optional technique — work backward.** Pick the closing image first and build toward the opener. This often yields a fresher, building sequence than the default start-strong/end-strong instinct.

Tune the hero/quiet ratio to `intended_feeling`: contemplative → more quiet images and slower rhythm; bold/energetic → higher hero density.

### Layer 5 — Build the cross-gallery "best-of"

Regardless of structure, assemble one **featured / homepage set**: the single strongest, hand-sequenced 8–15 images pulled from across all galleries. This is the hook that lets a visitor decide whether to go deeper. Sequence it by the same rhythm rules. (This recommendation comes straight from how a Magnum commissioning editor advises photographers to build a site.)

**Structure decision:** if `structure` is "flat" (single-focus photographer), list galleries on one level — don't over-nest. Use nested collections only when the work spans genuinely distinct niches.

---

## Strategy Routing Table

Use the brief to pick the approach. If the user is unsure of `primary_axis`, default by type:

| Photographer type | Default primary axis | Audience lens prioritizes | Pacing default |
|---|---|---|---|
| Wedding | Project (each wedding a set) | Can they handle *my* day? warmth, key moments | balanced, emotional |
| Portrait | Genre or mood | relatability, range of people | gentle rhythm |
| Commercial / brand | Genre / service | range + technical command | higher hero density |
| Fine art | Mood or narrative | a voice, a feeling, conceptual depth | slow, lots of quiet |
| Documentary / photojournalism | Narrative | credibility, the story, the arc | story-driven |
| Landscape / travel | Mood or chronological-journey | sense of place and wonder | epic peaks + quiet |
| Product | Genre / category | clarity, consistency | clean, even |
| Mixed | Genre (top level) | self-selection by need | per sub-gallery |

Chronological is available but is the weakest default for a portfolio — clients rarely care *when* a shot was made. Use it only when the work is genuinely a time-based journey.

---

## Output Format

Produce a structured curation plan. ALWAYS include:

```
# Curation Plan — [photographer type], for [audience]

## Featured / Homepage (8–15)
Ordered list of image_ids with a one-line reason for each pick and its role (hero/quiet).

## Galleries
For each gallery:
### [Gallery name] — grouped by [axis]
- Rationale: one line on the conceptual thread.
- Sequenced order: image_ids in final order, each tagged hero/quiet, with note on any deliberate pairing.

## Cut list
image_ids removed, with brief reason (off-brand, near-duplicate of X, weak craft, etc.).

## Assumptions
Any parameters defaulted because they weren't supplied.
```

Keep rationales short. The value is in the decisions, not in long prose. If the user wants the result wired into a website, the JSON metadata from Layer 1 plus this plan is enough to drive a layout directly.

**Visual deliverable.** When this skill runs through the curator pipeline (see `CLAUDE.md`), the structured plan is rendered into a designed, viewable presentation — an HTML page (with a Download-PDF button) plus a PDF — so the photographer can *see* the grouping and sequence, not just read it. That page is built with the **frontend-design** skill (project root `SKILL.md`): commit to a distinctive, image-first aesthetic, never generic defaults. See `CLAUDE.md` §Step 6.

---

## Notes for Pipeline / Subagent Use

- The orchestrator runs Phase 1 once, produces the `curation_brief`, and passes it to every subagent. Subagents never ask questions.
- Subagents typically run **Layers 1–2** on their image batch and return the metadata list. The orchestrator runs **Layers 3–5** once over the combined metadata, because sequencing and grouping require seeing the whole pool.
- Keep per-image analysis lean — a vision model only needs the image plus a short prompt to fill the Layer 1 schema. Reserve the most capable model for the single Layer 3–5 reasoning pass.
