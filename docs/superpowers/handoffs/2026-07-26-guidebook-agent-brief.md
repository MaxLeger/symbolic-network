# Agent Brief: Design a built-in guidebook for the 777 reader

**Date:** 2026-07-26
**Status:** Ready to hand off
**Your job:** Design a guidebook layer for an existing macOS app. Produce a spec and an implementation plan. Do not write app code until the spec is approved.

---

## Start here

Read these before anything else:

| File | Why |
|---|---|
| `docs/superpowers/specs/2026-07-26-swift-navigation-app-design.md` | The app you are extending, and its stated constraints |
| `docs/superpowers/specs/2026-03-27-symbolic-network-schema-design.md` | Why the graph is shaped the way it is |
| `src/schema.ts` | The Zod schema — the single source of truth for the data shape |
| `data/graph.json` | The corpus: 94 nodes, 108 edges |
| `apps/SevenSevenSeven/Sources/SevenSevenSevenCore/` | The app: models, store, views |

Then run the app and use it for ten minutes before designing anything:

```bash
cd apps/SevenSevenSeven && ./make-app.sh debug && open SevenSevenSeven.app
```

Use `superpowers:brainstorming` first. This is creative design work with real forks in it, and the user should approve a design before you write a plan.

---

## What exists

A TypeScript project authors a knowledge graph of Aleister Crowley's *777* correspondences. A SwiftUI macOS app reads it.

**The data.** 94 nodes, 108 edges, in `data/graph.json`, validated by Zod. Nodes carry `id`, `label`, `category`, `tradition`, `description`, `archetype_id`, and an open `metadata` bag. Edges carry `source`, `target`, `relationship_type`, `weight` (0–1), `inverse_label`, `bidirectional`, `tradition`, and `notes`. **Every edge cites its 777 column in `notes`.** Coverage: 10 Sephiroth, 22 Paths, 22 Hebrew letters, 22 Tarot trumps, 7 planets, 7 metals, 4 elements. Categories `Deity`, `Color`, `Incense`, `Number` are declared in the schema but empty.

Two things the data does unusually well, which the guidebook must not undermine:

- **`archetype_id`** binds symbols across traditions into one archetypal slot. Path 15, the letter Heh, and the trumps attached to it all share `archetype-15-heh`.
- **Competing attributions coexist rather than being resolved.** Path 15 corresponds to The Emperor at weight 1.0 (Hermetic, 777 col. V) *and* to The Star at 0.9 (Thelemic, citing *Liber AL* II:57, "Tzaddi is not the Star"). The app renders both side by side and marks the group contested. Nothing in the system picks a winner.

**The app.** A Swift Package at `apps/SevenSevenSeven/`: `SevenSevenSevenCore` (library, all logic and views) and `SevenSevenSeven` (executable, only `@main`). It draws the Tree of Life as *canonical geometry* — the 10 Sephiroth at fixed coordinates, the 22 Paths between the termini named in their own `PATH_OF` edges. The other 62 nodes have no place on the Tree and are reached by travelling. Two-column split view: Tree left, node detail right. Search, ⌘[/⌘] travel history, live reload when `graph.json` changes, and BFS routing between any two nodes via a pinned origin. 39 tests, `swift test`.

---

## The problem you are solving

The app tells you *what corresponds to what*. It never tells you *how the system works*.

Concretely, from a real session: the user selects Malkuth. They get "Earth, 1.0, Hermetic, Crowley 777 col. V" and three paths terminating there, each cited. Every fact is correct and sourced. And none of it explains what a Sephirah is, why Malkuth is Earth, what a Path does, what the numbers mean, or what any of this is *for*. In the same session the user searched "Thoth" and got no matches — the deck name is a concept, and the app has no concepts, only nodes.

The user's words: *"it does allow me to navigate the information but it doesn't really help me understand it."* The purpose is **understanding the mechanisms of the system within Crowley's Qabalistic writings.**

So: a guidebook. Explanatory prose, woven into the thing the user is already looking at.

---

## What the guidebook has to explain

At minimum, the mechanisms below. These are the load-bearing ideas that make 777 a system rather than a lookup table. You may reorganise; do not silently drop any.

- **Emanation and the Lightning Flash.** Why the Sephiroth are numbered 1–10 and in that order; how each proceeds from the last; why the descent matters.
- **The three pillars.** Mercy, Severity, and the Middle Pillar; equilibrium as the organising principle; why Chesed and Geburah face each other.
- **32 = 10 + 22.** The Sephiroth and the Paths as the thirty-two paths of wisdom of the *Sepher Yetzirah*; why Paths are numbered 11–32.
- **The Hebrew letters as structure.** Three Mothers, seven Doubles, twelve Simples, and why that partition maps onto elements, planets, and zodiac signs. The letters are already in the data with `letter_type` and `gematria` in `metadata`.
- **Gematria as connective tissue.** Numbers as the mechanism by which unlike symbols are identified with each other. This is the actual engine of 777 and the app currently shows gematria values without a word of explanation.
- **The Four Worlds and the Tetragrammaton.** Atziluth, Briah, Yetzirah, Assiah, and YHVH mapped across them; how one Sephirah reads differently in each world. **Not currently in the graph at all** — decide whether it becomes data, guidebook-only, or both, and say why.
- **The Abyss and Daath.** Why there is a gap between Binah and Chesed, and why Daath is not an eleventh Sephirah.
- **What correspondences are for.** The practical mechanism: amassing correspondences to invoke a force. Without this the whole table is trivia. Crowley's introduction to 777 is the primary source.
- **Crowley versus the Golden Dawn.** Where he inherited, where he revised, and why. The Tzaddi/Star swap is already in the data as a contested pair — the guidebook must explain what that argument *is*, not just note that it exists. Also the Strength/Justice renumbering and the Thoth renamings, both already present in `metadata` as `thoth_name` and `golden_dawn_name`.

---

## Accuracy discipline — non-negotiable

This subject is dense with confident nonsense, and the existing corpus is careful. Match it or the guidebook is worse than nothing.

1. **Every substantive claim carries a source.** Same standard as the edges, all 108 of which cite a 777 column. Cite the work and the location: *777* by column or table, *The Book of Thoth*, *Magick in Theory and Practice*, *Liber AL vel Legis* by chapter and verse, *Sepher Yetzirah* by section.
2. **Attribute claims to a tradition.** Distinguish *Sepher Yetzirah* / general Qabalah / Golden Dawn / Crowley-specific / post-*Liber AL* Thelemic revision. The schema already has a `Tradition` enum; use the same vocabulary.
3. **Mark disputes as disputes and give both readings.** The app already refuses to pick a winner between the Emperor and the Star. Prose that flattens that would contradict the data sitting next to it on screen.
4. **Do not invent correspondences.** If 777 does not say it, do not imply it does. If a common claim is folklore rather than Crowley, say so.
5. **Say when something is uncertain.** "Commentators disagree" is an acceptable and often correct sentence. Smoothing over a genuine ambiguity is not.
6. **Write original exposition.** Crowley's prose is largely public domain, but this should be explanation in its own voice, not bulk reproduction. Short quotations where a phrase genuinely matters; no wholesale transcription. Reproducing 777's *tables* is fine — they are the factual substrate the graph already encodes.
7. **No runtime network or model calls.** The app is offline and reads one local file. The guidebook ships as content, not as a generated-on-demand feature.

If you cannot source something to the required standard, cut it. A shorter guidebook that is right beats a complete one that is confident and wrong.

---

## Hard constraints

- **`data/graph.json` stays the single source of truth for correspondences**, written only by the TypeScript side (`src/cli.ts`, `scripts/seed-paths.ts`). The app is strictly read-only and must remain so.
- **Guidebook prose is a separate corpus.** Do not stuff essays into `graph.json`. That file is generated and validated as a correspondence graph; long-form text does not belong in `notes`. Design a separate content store cross-referenced by node id, and decide its format deliberately (Markdown files, a JSON corpus, something else) with reasons.
- **Cross-references must survive a reseed.** `scripts/seed-paths.ts` is idempotent and re-runnable; node ids are stable. Anything keyed to something less stable than an id will break.
- **Swift Package structure holds.** Logic and views in `SevenSevenSevenCore`, only `@main` in the executable.
- **TDD, tests against the real data.** The existing suite decodes the actual `graph.json` rather than fixtures, so a schema drift fails loudly. Any guidebook corpus deserves the same treatment: a test that every cross-referenced node id actually exists is the obvious one, and its absence would be a design smell.
- **Commit style:** conventional prefixes, imperative, atomic, matching the existing history.

---

## Design questions you must resolve with the user

Do not guess these. They change the shape of everything downstream.

1. **Depth.** A glossary of short definitions, a set of essays, or a structured course with an intended reading order? These are very different products.
2. **Surfacing.** A third column? An inspector panel? A separate reading mode with its own table of contents? Contextual "why this?" expanders inline in the node detail? The Tree is the anchor of the current design — decide whether the guidebook orbits it or sits beside it.
3. **Progressive disclosure.** Is there a one-line gloss layer under a paragraph layer under a full essay, or one depth only?
4. **Concepts that are not nodes.** The Abyss, the Pillars, the Lightning Flash, the Four Worlds. Do these become graph nodes (new `Category` cases, which means changing the Zod schema and the Swift enums together), guidebook-only entities, or both? This is the single most consequential fork in the design.
5. **Authorship.** Who writes the prose, and over what timeframe? A design that assumes 40 essays appear by magic is not a design.
6. **Scope for v1.** What is the smallest guidebook that genuinely helps? Name it, and name what is deferred.

---

## Deliverables

1. **A design spec** at `docs/superpowers/specs/YYYY-MM-DD-guidebook-design.md`, following the structure of the existing specs in that directory.
2. **A content model**, with **at least three real entries written out in full** — one Sephirah, one Path, one non-node concept such as the Abyss. Real sourced prose, not placeholders. These prove the model works and set the standard for everything after.
3. **A UI design** for surfacing it, consistent with the existing dark/gold treatment in `Views/Theme.swift`.
4. **An implementation plan** at `docs/superpowers/plans/YYYY-MM-DD-guidebook.md` via `superpowers:writing-plans`, in TDD task form matching `2026-07-26-swift-navigation-app.md`.

---

## Explicit non-goals

- Do not implement before the spec is approved.
- Do not modify the correspondence schema without raising it as question 4 above and getting an explicit decision.
- Do not add runtime network access, telemetry, or model calls.
- Do not touch the TypeScript authoring tools unless question 4 resolves toward new node categories, in which case Zod and the Swift enums change together and the decode contract test is what catches the drift.
- Do not reproduce long passages of copyrighted text.

---

## Known small defect, fix it if convenient

`Views/NodeDetailView.swift` renders the relationship label (`PATH_OF`, `HAS_PATH`, `IS_RULED_BY`) at 9pt in `Theme.muted`, which is effectively invisible against the row background. The information is correct and present; it just cannot be read. A guidebook that explains what `PATH_OF` means makes this worse if the label itself stays unreadable.
