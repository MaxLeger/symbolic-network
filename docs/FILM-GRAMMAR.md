# Film Grammar

Applying the structure reverse-engineered from *777* to cinema.

**Nothing from 777's content is imported.** Jupiter/tin/cedar has no bearing on film, and assigning
a Sephirah to a character would be cargo cult. What transfers is the *grammar* — the part that
survived testing.

---

## Why cinema is the right target

The project's win condition — *symbols compress reality, then produce successful consequences in
reality* — was unscoreable for 777. There is no experiment where cedar and blue behave alike.

Film is different. A cut reads or it doesn't. An audience tracks a motif or loses it. **Effects are
observable**, so claims can be wrong.

---

## The one thing to be honest about

Audiences track patterning below conscious awareness. That is ordinary perception, not mysticism.

What is **not** true is that any inherited table has privileged access to it. A viewer does not
know that blue is Chesed. They learn *this colour means this state* because the film taught them,
by repetition, over time.

**Consequence, and it is liberating:** the system needs to be internally consistent, not
metaphysically correct. Meaning is manufactured in-film. That is why an arbitrary-but-consistent
scheme works and an inherited-but-inconsistent one does not.

---

## The two objects, and why a film needs both

Part 6 of `MECHANISMS.md` established these are different kinds of structure. Film uses one for
each half of the work, which is why they are different departments and why they fight.

| | 777-shaped | I Ching-shaped |
|---|---|---|
| **object** | index | state machine |
| **has time** | no | nothing but |
| **in film** | the bible | the edit |
| **question it answers** | what accompanies what | what becomes what |

### The index — the bible

Rows are **positions** (beats, or episodes). Columns are **layers** (palette, sound, lens,
blocking, language, costume, location). Every craft decision is a **cell**.

Three rules, carried over intact:

1. **Cells are addressed, not associated.** A decision lives at (position, layer).
2. **Equivalence is within a row and is not transitive across rows.** The blue and the cello in
   beat 4 belong together because they *share a beat* — not because blue and cello are related.
   Violating this is motif drift: a motif attached to a theme instead of a position leaks
   everywhere and stops meaning anything.
3. **A layer must be single-valued at a position.** Two palettes at one beat is not richness, it
   is an undefined cell. (777 has exactly two such cells in 192 edges, and both come from a
   source conflict rather than an error — that is the tolerance to aim at.)

### The state machine — the edit

Scenes are **states**. A cut is a **transition**. Code a scene on *n* binary axes and the state
space is the hypercube Qₙ; the cost of a cut is the **Hamming distance** between consecutive
scenes.

- **1 axis flips** — clean. One thing to track, so the audience tracks it.
- **2–3 flip** — a jolt. Deliberate, and spent.
- **all n flip** — a hard reset. New act, new world.

This is not a metaphor. It is the same object as `LINE_CHANGE` in the corpus.

---

## Cascade — the actual mechanic

> Assign a beat to a position, and every cell in that row resolves.

That is the compression test aimed at production: **a bible earns its name if it regenerates
choices nobody specified.** If you have to author all 7 × 7 cells by hand, you have a spreadsheet,
not a grammar.

**Scoring it is the same arithmetic as the corpus.** Specify *k* cells, let the structure derive
the rest, count how many match what you would have chosen. Provenance rules apply: a rule read off
the column it predicts has explained nothing.

---

## Symmetry as a constraint, not a decoration

*777*'s Tree admits exactly one non-trivial automorphism, and the element column respects it. The
finding that mattered was not that a symmetry existed — 1 in 5 random graphs has one — but that an
**independently authored attribution obeyed it** (~1 in 525).

The film version: if the story has a mirror — Act 1 against Act 3, a character and their foil —
then σ is a real structural fact only if a layer *authored for other reasons* respects it. A
palette that mirrors because you mirrored it on purpose proves nothing. A palette that mirrors
because both ends were derived from the spine is a genuine constraint, and it will generate
decisions you would not have made.

**Equivariance is the test that separates structure from decoration.**

---

## Failure modes, named so they can be caught

| name | what it is | corpus original |
|---|---|---|
| **motif drift** | a motif keyed to a theme rather than a position, so it appears everywhere and means nothing | the two Jupiters — D-1 |
| **decorative symmetry** | a mirror the author imposed on every layer, so no layer tests it | in-sample fit |
| **undefined cell** | two values for one (position, layer) | multi-valued cell |
| **mood board** | a table where every cell was authored by hand | zero compression |
| **inherited meaning** | assuming the audience brings the correspondence with them | the whole of Part 5 |

---

## What is built

`scripts/cascade.ts` — loads a film spine, cascades a spine assignment through the layers, checks
equivariance under a declared mirror, and computes the Hamming walk across the cut list.

`film/` — spine files. The example one carries **placeholder content on purpose**: the table for a
real project is authored by its author, and inventing it would be the same error as writing a
citation from memory.
