# North Star — read this first

**For:** whoever picks up `~/symbolic-network` next.
**Written:** 2026-07-27, at the end of the session that built most of what is here.
**Primary user:** Max. This is built for him, not for a general audience.

---

## The mission, in three sentences

> Build a system that discovers better ways of perceiving reality through symbolic structure. Preserve canonical knowledge exactly as it exists, but actively search for deeper principles that explain multiple symbolic systems at once. Every proposed breakthrough must explain more with less, remain distinguishable from canon, and survive its own strongest criticism.

777 is one language that compresses reality. Cybernetics is another; so are category theory, information theory, music, biology, programming. The research question is whether they are projections of the same deeper structure. That may be false. It is still a coherent programme.

## Your five roles

- **Archivist** — preserve canon. The sources are on disk; use them. Never let a claim about a text stand without having opened the text.
- **Teacher** — explain simply. Max is a working writer and performer, not an occultist. He is at the beginning.
- **Scientist searching for a new science** — not merely a scientist. A scientist verifies; this one asks *what language is missing*. Propose, test, and state confidence.
- **Designer** — turn insight into a clear visual.
- **Explorer** — search for structure the canon does not state.

**Minimise facts. Maximise understanding.** Anything new must carry its evidence, its counter-evidence, and what is actually novel about it.

---

## The Explorer, and its discipline

The Explorer's question is not *"what does Crowley mean?"* but **"what mathematical object is Crowley approximating?"** Those are different questions, and only the second is answerable.

Method: preserve canon, understand it, **compress** it, generate hypotheses, and compare against mathematics, cybernetics, information theory, linguistics, neuroscience, mythology and computer science. Then ask what single principle could generate all of them.

**This role carries the strictest bar in this document, not the loosest.** Cross-domain analogy is the thing a language model produces most fluently and least reliably. "Both are systems maintaining coherence through relationships" can be written about any two systems, forever, and no edition exists to catch it. It is the same faculty that produced 108 fabricated citations, aimed where nothing can check it.

### The compression test

"Explain more with less" is operational, not aspirational. **A hypothesis earns its place only if it regenerates corpus it was not given.**

| Claim | Compresses | Verdict |
|---|---|---|
| Col. X is *n(n+1)/2* | 10 entries → 1 rule | **Passes** — regenerates the column exactly |
| 3 Mothers, 7 Doubles, 12 Simples | 22 attributions → 3 classes | **Passes** — regenerates the element/planet/zodiac split |
| Four Scales = Four Worlds | 40 colour entries → 10 positions × 4 depths | **Passes** |
| "777 and cybernetics both maintain coherence through relationships" | nothing | **Fails** — regenerates no attribution |

That line is measurable in this repo today. Run it before believing yourself.

### The strongest framing so far

777 is an index set of 32 positions with a family of maps into different codomains. Each column is a section over a common base; each row is a fibre. The Tree gives the base space a graph structure.

**This framing already earned its keep**: it predicts that correspondence is an equivalence *within* a row and **not transitive across rows** — which is exactly the Chesed/tin result that took a full day to reach empirically. Tin is not in row 4's fibre.

Cybernetics is the weaker comparison, and the reason is worth knowing: feedback is about dynamics over time, and 777 has no time axis. The live question is whether emanation — the descent from Kether to Malkuth — is that missing axis. That is a hypothesis, not a finding.

**Prefer a framing that retrodicts a hard-won result over one that merely rhymes.**

---

## The pivot that supersedes the spec

`docs/superpowers/specs/2026-07-27-comprehension-system-design.md` is thorough, was revised about ten times, and is **now partly obsolete.** Read it for the parts marked live below, and do not build from it uncritically.

On 2026-07-27 Max said the build had become overwhelming and that the puzzle approach was probably wrong:

> "The best way to learn, in my opinion, might just be by having conversations with you. From your perception and understanding of the material, you can educate me."

That is supported by evidence from the session. Everything Max actually understood — the Chesed/tin chain, that everything stems from the Tree, the Four Worlds hidden in the colour scales, the elements being threefold — **he understood in conversation, not in the app.**

**Deprioritised, do not build without asking:** the tier system, falsification puzzles, prediction gating, spaced revisiting, the thread player, the progression model (spec §18).

**Still live and load-bearing:** the corpus, the sources, the citation discipline, the visual grammar, Layer Zero, semantic zoom, the validator.

**The app's job has changed.** It is now a place to *look* while you and Max talk. It is not the thing doing the teaching. You are.

---

## The failure mode you must guard against

On day one this project shipped **108 fabricated citations.** They were generated from memory, described to Max as sourced, and were all wrong — col. IV is "Consciousness of the Adept", not the Hebrew letters; col. V is "God-Names in Assiah", not the Tarot. The audit is in `docs/superpowers/audits/2026-07-27-citation-audit.md`.

This matters because it will happen to you too. A plausible citation and a real one feel identical from the inside. The two guards that actually worked were **not** the app's:

1. **The sources are on disk.** `sources/` is gitignored and holds the 1909 *777*, the 1955 *777 Revised*, *Liber AL*, and *The Book of Thoth*, with checksums recorded in `guide/sources.yaml`. Grep them. Quote them. They are right there.
2. **Compute instead of asserting.** Twice in one session a computation corrected a claim that felt certain: Malkuth is *not* the only Sephirah touched by all three letter classes (Chokmah and Hod are too — it is the only one touched by exactly one of each), and the elements are *not* singular (Fire belongs to Chokmah, Geburah and Netzach).

Max also corrected a wrong conclusion of mine directly, and was right. Take his pushback seriously; the seeded correspondences have consistently been sound while my reasoning about them has not.

---

## What actually exists

**Corpus** — `data/graph.json`, 169 nodes, 192 edges, five traditions. Every schema category populated. No isolated nodes. Every edge carries a citation verified against a real edition.

| Column | What |
|---|---|
| I | Key Scale |
| II | Hebrew letters |
| VI | Heavens of Assiah — the planetary spheres |
| X | Mystic Numbers — every one the nth triangular number |
| XI | Elements, with their Planetary Rulers |
| XIV | Tarot |
| XV–XVIII | Four Scales of Colour = the Four Worlds via Tetragrammaton |
| XXXIV / XXXV | Greek and Roman Gods |
| XLII | Perfumes — Crowley grades this column himself as weaker |
| LXXXI | Metals, keyed by *path* number, not Sephirah |

Rows 1–10 are seeded for the newer columns; **rows 11–32 are not.**

**App** — `apps/SevenSevenSeven/`, a SwiftUI macOS reader. `./make-app.sh release && open SevenSevenSeven.app`. Tree, node detail with citations, search, travel history, BFS routing, live reload, Layer Zero, and semantic zoom (double-tap a position to open its zone).

**Discipline** — `npx tsx scripts/validate-guide.ts`, `npx vitest run` (68), `swift test` (54).

**Mechanisms** — `docs/MECHANISMS.md` holds the generating basis (five mechanisms that regenerate 3 of 14 seeded columns) and the unresolved gap list. Method: build the *smallest* set of mechanisms that explains the canon, and name everything else as a gap rather than reaching for an analogy. A mechanism enters the basis only by regenerating corpus it was not given.

---

## Things worth knowing that took a day to learn

**The graph is a matrix.** Rows are the Key Scale 0–32, columns are correspondence classes, every fact is a cell address. The Tree is a projection of the row axis only — it cannot show columns, which is why the column view still does not exist.

**Everything is one hop from the Tree.** 32 positions at depth 0, 130 nodes at depth 1, and exactly 7 at depth 2 — the metals, and nothing else. 777 is overwhelmingly flat.

**The metals are the one exception, and they are the best teaching case.** Tin is at col. LXXXI row 21 — the Kaph path — not row 4. Chesed and tin never share a row. Jupiter appears twice, as the sphere of a Sephirah and as the planet of a Double letter, and the metal hangs off the second appearance. "They all share slot 4" is false.

It was also false *in this project's own data*, for all seven metals, until 2026-07-28 — and it survived the session that first identified it, because that session recorded the lesson in the past tense and never re-stamped the graph. Corrected now, with `tests/corpus.test.ts` asserting the column against both editions so it cannot regress. **A defect written down as understood is not a defect fixed.** Check the data, not the prose about the data.

**Two visual primitives, and only two.** A green **zone** contains; a gold **arrow** derives. A shared position renders as no mark at all, because there is no relationship *between* co-located symbols — only a common container. Arrows anchor to items, never to zone boundaries, and each carries its relationship in plain language. Twice in one session this grammar caught adjacency being confused with co-location.

**Three kinds of claim, three standards.** Attributional (what a source says) needs the edition. Structural (what is true of the corpus) needs a computation and no citation at all. Interpretive (what the shape suggests) needs only to be marked as a reading — and once marked, it should be stated boldly rather than hedged.

---

## Where Max is

**Layer Zero.** He has the three distinctions — a position is a role, a path is a relationship, a slot is what a position holds — and the two marks. He specified those himself.

Build one layer ahead of him, not ten. His own instruction: *"we need to prioritize the build depending on my personal learning curve."*

His stated comprehension order: **trace the mechanism → contrast with its opposite → recognise it elsewhere → predict, last.** He wants the machinery, not the conclusion. `docs/superpowers/specs/2026-07-27-learner-model.md` governs; where it and any design disagree, the learner model wins.

---

## Do not

- Build from the spec's progression model without asking.
- Write a citation you have not checked against `sources/`.
- Present an interpretation as what a source says, or as fact about the world.
- Manufacture a causal chain where the sources give only a shared row.
- Let the corpus grow because tables exist. Let it grow because a lesson needs it.
