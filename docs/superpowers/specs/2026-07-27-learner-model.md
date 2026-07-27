# Learner Model — Phase 1

**Date:** 2026-07-27
**Status:** Established through direct discovery with Max. Not a hypothesis.
**Scope:** Input to the comprehension-system design. Constrains Phase 2 interaction models.

---

## Why this document exists

The agent brief supplied a hypothesised learner model and instructed that it be validated rather than frozen. It was validated across five questions, each framed as a concrete interaction with the existing app. Where Max's answers went beyond the options offered, his own words are preserved and take precedence over any paraphrase.

---

## 1. Entry: whole architecture first

Max locates details inside a model of the complete system. He does not assemble a system from accumulated details.

**Consequence:** the app must be able to present the whole before any part. A design that only explains nodes as they are clicked fails this learner regardless of how good the individual explanations are.

## 2. Delivery: guided tour with the Tree responding

> "The primary opening should be a short guided tour in which the Tree responds directly to each explanation. I need the architecture explained as one system, but I understand it best when each idea is immediately attached to something visible and spatial."

Each idea must attach to something visible and spatial *as it is introduced*. The Tree highlights, dims, isolates, or animates the relevant structure per beat.

A brief construction animation may open the tour, but:

> "animation must support the explanation rather than replace it."

## 3. The required sequence

Max specified the order of the opening tour:

1. the ten Sephiroth as the primary structure
2. the Lightning Flash and why their order matters
3. the three pillars and the balancing relationships
4. the twenty-two Paths, and why 10 + 22 produces the thirty-two paths of wisdom
5. the Hebrew-letter, elemental, planetary, zodiacal, and Tarot layers placed onto that structure
6. correspondence as the mechanism linking those layers

This is a specification, not a suggestion. Note that it ends on *mechanism*, not on content — the tour's destination is the idea that correspondence is a method.

## 4. Persistence and repeatability

> "After the tour, leave me with a persistent annotated overview map that I can return to at any time. This becomes my cognitive home base during free exploration."

> "Do not make this a long onboarding sequence that I only see once. It should be replayable by section, skippable, and accessible as the permanent 'Architecture' mode of the app."

**Consequence:** the tour is a mode, not a first-run experience. Per-section replay is a hard requirement. Any design treating this as onboarding is rejected.

**The rhythm, in his words:**

> brief visual construction → guided explanation with the Tree responding → persistent whole-system map → free exploration with re-anchoring

## 5. Density: two or three sentences per beat

Roughly 25 short beats rather than 6 long ones. The diagram carries most of the explanatory load; text is the smallest thing that makes the next visual change meaningful.

**Consequence:** this rules out the essay-shaped guidebook that the original handoff brief assumed. Long-form prose is not the primary unit. It may exist as an optional depth layer, but it is not what the comprehension layer is made of.

## 6. Comprehension mechanism, in order

> "trace the mechanism → contrast with its opposite → recognize it elsewhere → later predict from the model"

1. **Trace the chain, hop by hop.** Primary. "I understand something when I can see the machinery connecting each layer, not when I'm only shown that several symbols share a slot."
2. **Contrast with its opposite.** Chesed against Geburah; the pair defines both.
3. **Recognise the pattern elsewhere.** Transfer outward.
4. **Predict from the model.** Deferred — "when I have enough of the model to make a reasoned prediction rather than a random guess." Prediction is a late-stage instrument, not an engagement device.

## 7. The link taxonomy — hard constraint

> "do not manufacture a causal chain where the sources only provide parallel attributions."

Every connection the guide draws must declare which of these it is:

| Kind | Meaning |
|---|---|
| `direct_derivation` | One attribution historically or structurally produces another |
| `shared_key_scale_placement` | Several symbols are aligned in the same correspondence row |
| `interpretive_explanation` | The guide explains the symbolic quality they appear to share |

This is a required field on every guide-drawn link, not a stylistic preference. It is the single strongest constraint in this document.

### The canonical proof case: Chesed and tin

The naive account — "Chesed, Jupiter, and tin all share slot 4" — is **false**, and verification caught it:

- Chesed is Sephirah 4, Key Scale row 4.
- The sphere of Jupiter (Tzedeq) sits at row 4 of col. VI, *The Heavens of Assiah*. → `shared_key_scale_placement`
- Jupiter is also the planet of the double letter Kaph, which is path 21.
- Tin is attributed at row **21** of col. LXXXI, *Metals*, Table III — **not** row 4. → `direct_derivation` via the planet, not via the Sephirah

Jupiter appears twice, in two different roles, and that double appearance *is* the mechanism. Chesed and tin never share a row. Any explanation implying they do is manufacturing a chain the sources do not support.

This example must be carried into the pilot, because it is the case that proves the taxonomy earns its cost.

## 8. Transfer: all four modes

Asked which form of everyday use mattered, Max answered **all of the above**:

- **Decoding consumed work** — film, novels, games, art; reading structure in what he already watches and reads.
- **Composing new work** — using the system generatively for character sets, act structure, colour, series bibles. He is a working writer and performer; this is not hypothetical.
- **Naming existing intuitions** — supplying precise vocabulary and relations for patterns he already perceives.
- **Contemplative and personal** — states, decisions, moods, the shape of a day; the Tree as a map of experience.

**Consequence:** transfer prompts cannot be a single fixed type. The design must support at least these four registers, and probably let him choose or rotate the lens.

**Boundary.** The fourth register runs closest to the brief's prohibition: the app must never present an everyday coincidence as objective proof of a hidden correspondence, external force, prediction, or supernatural cause. Transfer prompts are framed as interpretive exercises — the system is a language for organising perception, and the app must not confuse that with a claim about causation.

---

## Anti-requirements

Rejected by these answers, explicitly or by implication:

- One-time onboarding that cannot be replayed.
- Essay-first guidebook as the primary unit.
- Gamification, scores, streaks, flashcard drilling.
- Prediction used as an engagement hook before the model can support it.
- Any explanation that flattens parallel attribution into causation.
- Explanations diluted for a generic beginner.
- Rigid lesson sequences that block curiosity mid-thought.

## 9. Revisit cadence

> "primarily contextual, secondarily exploration-triggered, and only lightly time-based"

In priority order:

1. **Contextual (primary).** A mechanism resurfaces because it is genuinely operating in whatever is currently on screen. The trigger is the material, not a schedule.
2. **Exploration-triggered (secondary).** Resurfacing keyed to where he has and hasn't been — a mechanism met once and not seen since, surfacing when he enters territory it governs.
3. **Time-based (light only).** A faint decay signal at most. Not spaced repetition, not a review queue, not a streak.

**Consequence:** the revisit system reads the graph and the exploration history, not a calendar. Any design whose resurfacing could fire on a node where the mechanism is not actually operating has failed this requirement.

**Open sub-question:** how a contextual resurfacing announces itself — interrupt, quiet annotation, or wait to be noticed. Deliberately varied across the Phase 2 interaction models so the choice of model settles it.

## Still open

- **Pilot selection.** Path 15 / Heh / Emperor–Star versus a Malkuth-centred pilot. The Chesed/tin case has emerged as a third strong candidate, since it exercises the link taxonomy harder than either. Max has since required that Chesed/tin appear as a stress test in *every* proposed interaction model, which may settle this.

---

## Traceability

Answers were given on 2026-07-27 in response to five questions, each grounded in a concrete interaction with the running app. Sections 2, 3, 4, 6, 7 and 8 quote Max directly. Where this document and any later design disagree, this document governs, and the design changes.
