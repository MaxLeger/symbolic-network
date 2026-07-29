# Mechanisms and Gaps

**Method:** construct the smallest set of underlying mechanisms that explains the canonical
correspondences. Everything not explained goes on the gap list, named and left open.

This document does **not** draw connections between 777 and other domains. That is a separate
question and a lower-confidence one. Everything here is internal to the corpus.

**Registers**, per the project's three-claim rule:
*A* = attributional (a source says it; needs the edition).
*S* = structural (true of the corpus; needs a computation, no citation).
*I* = interpretive (a reading; marked as such, stated plainly).

Generated: 2026-07-28, against `data/graph.json` at 169 nodes / 192 edges.

---

## Part 1 — The generating basis

Five mechanisms, plus the substrate they operate on. Each states what it generates, and how far
that generation was actually checked.

### M0 — The address *(S)*

Every fact in 777 is a cell with two coordinates: a **row** (Key Scale, 0–32) and a **column**
(a correspondence class). There is no third coordinate and no time axis.

Two consequences, both load-bearing:

- Correspondence is an **equivalence within a row**. It is **not transitive across rows.**
- The Tree of Life draws the row axis only. It cannot display a column, and therefore cannot
  display a column error. (See D-1: seven such errors went unseen.)

M0 generates no content. It is what makes the other four statable, and what makes their
failures detectable.

### M1 — Triangular numbers *(A, verified generatively)*

> Column X, row *n* = *n(n+1)/2*.

**Generates:** 10 of 10 entries, exactly. Verified by computation against the corpus — every
Mystic Number is the *n*th triangular number with no exceptions.

**Cost:** one rule replaces ten facts.

### M2 — The 3 / 7 / 12 partition *(A)*

> The 22 Hebrew letters divide into 3 Mothers, 7 Doubles and 12 Simples; these carry the
> elements, the planets and the zodiac respectively.

**Generates:** the *category* of every row from 11 to 32 — whether a given path holds an element,
a planet or a sign. Row 11 is Air, rows 15–20 and 22–29 are the zodiac in order, and the seven
Doubles are the planets.

**Does not generate:** *which* letter sits at which row. That assignment (column II) is primitive.

**Verification:** the zodiacal rows are directly legible in the 1909 text at
`777-1909-liber777.txt:433–446` — Aries at 15 running in order to Pisces at 29. The
element at row 11 (Air / Ruach) is legible at line 421.

### M3 — Chaldean descent *(A + I)*

> Columns VI assigns the seven classical planets to Sephiroth 3–9 in descending Chaldean order:
> Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon.

**Generates:** 7 of 7 entries. Verified against the corpus by computation.

**Register note:** that the *values* are these seven in this order is attributional — "Sphere of
Mercury" at 8 and "Sphere of Luna" at 9 are legible at `777-1909-liber777.txt:418–419`. That the
ordering *principle* is Chaldean descent is a reading. It is a well-supported one, since the
sequence is exactly the classical order, but 777 does not say so in these words.

### M4 — Sphere / path duality *(A, and the strongest result here)*

> Each of the seven planets has **two** addresses in 777: once as a **sphere** — a Sephirah in
> rows 3–9 — and once as a **path**, the Double letter that carries it. Attributions hang off
> one or the other, and which one is not optional.

**Generates:** the whole of column LXXXI (Metals), at **zero additional cost**, because the
planet→Double-letter map is already required by M2.

This mechanism was tested the right way round: the map was written down first and the metals
column derived from it, then compared against the source. It predicted all seven placements
correctly —

| Planet | Sphere | Path | Metal predicted | Source |
|---|---|---|---|---|
| Mercury | Hod (8) | Beth (12) | Mercury @ 12 | ✔ |
| Moon | Yesod (9) | Gimel (13) | Silver @ 13 | ✔ |
| Venus | Netzach (7) | Daleth (14) | Copper @ 14 | ✔ |
| Jupiter | Chesed (4) | Kaph (21) | **Tin @ 21** | ✔ |
| Mars | Geburah (5) | Peh (27) | Iron @ 27 | ✔ |
| Sun | Tiphareth (6) | Resh (30) | Gold @ 30 | ✔ |
| Saturn | Binah (3) | Tau (32) | Lead @ 32 | ✔ |

Source: `777-1909-liber777.txt:2441–2447` and `777-revised-1955.txt:1770–1776`, which agree
verbatim.

**This is the only mechanism so far that has regenerated a column it was not given**, and it
immediately exposed seven errors in the corpus (D-1). By the compression test, it is the one
result in this document that has clearly earned its place.

### M5 — Tetragrammaton depth *(A for the letters, I for the mapping)*

> The four Scales of Colour are not four columns. They are **one** attribution seen at four
> depths, keyed to the letters of יהוה — King/Yod, Queen/Heh, Emperor/Vau, Empress/Heh final —
> corresponding to Atziluth, Briah, Yetzirah, Assiah.

**Generates:** the *structure* — why there are exactly four scales, why they are ordered, and why
a row's four colours should be read as one entry rather than four.

**Does not generate:** any colour value. Not one. Deep violet at Chesed in the King Scale does
not follow from anything in the basis.

**Register note:** the corpus records that Crowley states the King/Atziluth identification
outright, and that the remaining three follow from the letters taken in order. The first is
attributional; the extension to the other three is a reading, and is marked as such on the edges
themselves.

---

## Part 2 — Coverage

Fourteen columns are seeded in the corpus. The basis accounts for:

| | Columns | Count |
|---|---|---|
| **Fully generated** | X, VI, LXXXI | **3** |
| **Structure generated, values not** | XV, XVI, XVII, XVIII | **4** |
| **Category generated, assignment not** | I, II | **2** |
| **Not generated at all** | XI, XIV, XXXIV, XXXV, XLII | **5** |

Three of fourteen columns fall out of five rules. That is the honest number, and it should be
quoted as such rather than rounded up by counting the partial cases.

---

## Part 3 — The unresolved gap list

Numbered so they can be cited, closed, or argued with individually.

### D — Defects in this corpus (actionable now)

**D-1 — All seven metals were keyed to the wrong rows.** `data/graph.json` stamped every metal to
the planet's *sphere* (rows 3–9) instead of its *path* (12, 13, 14, 21, 27, 30, 32). Lead sat at
Binah, tin at Chesed, and so on for all seven. **Status: CLOSED 2026-07-28.** Re-stamped to the
path archetypes; each of the seven citations now names its row and states which appearance of the
planet the metal hangs off; `tests/corpus.test.ts` asserts the column against both editions and
fails if any metal returns to a Sephirah row.

**D-2 — `NORTH-STAR.md` retired D-1 as solved.** It described the tin error in the past tense
— "*was* in this project's own data." The lesson was recorded; the fix never landed, and the
prose is why nobody looked again. **Status: CLOSED 2026-07-28**, and rewritten to say so.

**D-3 — The Emperor Scale is missing row 1.** **Status: CLOSED 2026-07-28 — NOT A DEFECT.** The
entry was there. Queen and Emperor give Kether the same colour ("White brilliance",
`777-1909-liber777.txt:640`), so the two attestations share one edge, joined by `addCitation` as
"…; also col. XVII…". The analysis script matched only the *first* `col. N` in a note and silently
dropped the rest, which invented the gap. The extractor now reads every citation on an edge.

The lesson generalises past this one cell: **a defect reported by a tool is a claim about the
tool as much as about the data.** D-1 was real and D-3 was not, and both looked identical coming
out of the same script.

### G — Gaps in the sources as held on disk

**G-1 — The planet-per-row table is OCR-destroyed.** In the column II region of the 1909 text,
rows 12 and 21 are legible (Mercury, Jupiter); rows 13, 14, 27, 30 and 32 are unreadable noise.
M4's map is therefore confirmed directly at two of seven points, and at the remaining five only
by triangulation — the metals column and the Tarot names (Magus, High Priestess, Empress, Wheel
of Fortune, Tower, Sun, Universe) agree with it independently. This is strong, but it is not the
same as reading it. **Closes with a cleaner scan.**

This category matters and should not be merged with the others: a gap in *our copy* is not a gap
in *the tradition*.

### U — Genuinely unexplained attributions

No mechanism in the basis generates any of these. Listing them is the point; inventing rules for
them is the failure mode.

**U-1 — Column XI, the Elements (10 entries).** Which element belongs to which Sephirah does not
follow from anything above. Note the related structural finding already computed: the elements
are *not* singular — Fire is attached to Chokmah, Geburah and Netzach.

**U-2 — Column XIV, the Tarot (22 entries).** The trump-to-path assignment is primitive. It is
also the site of the single best-known dispute in the system — the Tzaddi verse at *Liber AL*
I:57 — which the basis has nothing to say about.

**U-3 — Columns XXXIV and XXXV, the Greek and Roman Gods (20 entries).** Attributed by
resemblance of function. Jupiter appearing at both row 1 and row 4 in column XXXV, on the stated
grounds that he is the Supreme Creator at one and the Father at the other, is a judgement, not a
derivation.

**U-4 — Column XLII, the Perfumes (9 entries).** Crowley grades this column himself as resting on
tradition, legend and clairvoyant observation, with a less apparent rational basis than the Gods
or the Weapons. His own confidence is low; ours should not be higher.

**U-5 — The letter-to-row assignment (column II).** M2 says row 15 holds a sign of the zodiac. It
does not say why Heh. This is the largest single block of primitive data in the system.

### Q — Open questions, not yet claims

**Q-1 — Is there a time axis?** M0 records that the corpus has none: no mechanism here has a
dynamic component, and every relation is static co-location. Whether emanation — the descent from
Kether to Malkuth — supplies one is open. **Not asserted.**

**Q-2 — Do rows 11–32 change the coverage?** Columns VI, XI, X, XXXIV, XXXV, XV–XVIII and XLII
are seeded only for rows 1–10. Whether the basis holds, weakens or breaks over the paths is
untested, and untestable until those rows exist.

**Q-3 — Is the basis minimal?** Five is the smallest set found, not the smallest set that exists.
M2 and M4 share the planet→Double-letter map; if some deeper rule generated both the partition
and the duality, the count drops to four.

---

## Part 4 — Operations and invariants *(added 2026-07-28)*

Names stripped. What the structure *does*, tested rather than described. All verdicts computed
against the corpus; nothing here rests on what a symbol is called.

### Operations actually instantiated

| Operation | Verdict | Evidence |
|---|---|---|
| **Containment** | present | rows partition cells; every attribution has exactly one row |
| **Symmetry** | present, exact | σ below — an involution, automorphism on all 22 edges |
| **Polarity** | present, = σ | σ² = id; not decoration, a group action |
| **Hierarchy** | present, weak | emanation orients all 22 edges low→high, 0 flat edges → DAG |
| **Cycles** | present, undirected only | cycle rank 13 |
| **Feedback** | **absent** | a DAG has no directed cycle; there is nowhere for feedback to live |
| **Recursion** | **not found** | the Four Worlds are a *product* (10 × 4), not a nesting; nothing in the corpus contains a scaled copy of itself |
| **Transformation** | **untested** | paths could be read as maps, but no composition law has been checked (Q-5) |

The two absences are findings, not omissions. They are what the corpus does **not** do.

### σ — the reflection

σ = (Chokmah Binah)(Chesed Geburah)(Netzach Hod), fixing Kether, Tiphareth, Yesod, Malkuth.

**σ is a graph automorphism of the Tree.** Verified on all 22 edges — the edge set maps onto
itself exactly. Degree sequence corroborates: the swapped pairs match at 4/4, 4/4, 5/5.

**Column XI is σ-equivariant.** The elements partition the ten positions 3 + 3 + 3 + 1, and σ
carries that partition to itself: σ(Fire) = Water exactly, σ(Air) = Air, σ(Earth) = Earth.
Fire {Chokmah, Geburah, Netzach} ↔ Water {Binah, Chesed, Hod}; Air {Kether, Tiphareth, Yesod};
Earth {Malkuth}. The element attributions and the Tree's edge set are independent inputs, so this
commuting is a real result and not a restatement.

**This gives a new axis for classifying columns: σ-equivariant or not.** Computable for all
fourteen. Only XI has been checked. (Q-4)

### The tension — the sharpest thing found so far

σ induces a permutation on the 22 paths. **It does not preserve the 3 / 7 / 12 classes: 8 of 22
paths change class.** Six paths are fixed (rows 13, 14, 19, 25, 27, 32 — the three middle-pillar
verticals and the three horizontals). The breaks are four transpositions:

    11 Aleph  (Mother) ↔ 12 Beth   (Double)
    23 Mem    (Mother) ↔ 21 Kaph   (Double)
    31 Shin   (Mother) ↔ 29 Qoph   (Simple)
    28 Tzaddi (Simple) ↔ 30 Resh   (Double)

**No Mother is fixed by σ.** All three are displaced out of their class.

So the system carries **two organizing principles that do not commute**: the Tree's geometry and
the alphabet's partition. Neither derives from the other. Both are load-bearing. They disagree on
8 of 22 paths.

**Prediction this makes** *(the first falsifiable one in this document)*: any attempt to derive
the Mother/Double/Simple classes from the Tree's geometry must fail. If some future column turns
out to be generated by both σ and the partition simultaneously, this claim is wrong.

**Observation, unexplained:** Tzaddi is in a breaking pair, and Tzaddi is also the letter of the
*Liber AL* I:57 dispute. σ pairs Tzaddi with Resh; the dispute pairs it with Heh. Different
pairings, no relationship found. Recorded so it is not rediscovered as if it meant something.

### Invariants — what cannot change

Ranked by how much collapses if violated.

1. **The edge set must be a union of σ-orbits.** Add or remove one asymmetric path and polarity
   stops being structural. This is the tightest constraint found.
2. **Every column must be single-valued on rows** — otherwise "correspondence within a row" is
   not well defined. Holds everywhere except two cells (see 6).
3. **Correspondence is not transitive across rows** (M0). Breaks the moment a value is credited
   to a row it does not occupy — which is exactly how D-1 happened.
4. **32 = 10 + 22, and 22 = |edges|.** The letter count *is* the edge count. Change the Tree's
   shape and the alphabet no longer fits it, taking 3 + 7 + 12 with it.
5. **Degree sum 44.** No path can be added without altering two positions.
6. **Exactly two cells are undecided**, col. XIV rows 15 and 28, and they are undecided as a
   *transposition* — 777 gives Heh/Emperor and Tzaddi/Star, *Liber AL* I:57 and the New Comment
   swap them. The system's only internal contradiction has the form of a 2-cycle, and it is a
   conflict between sources rather than an error in either.

### New gaps

**Q-4 — Which columns are σ-equivariant?** Checked for XI only. Cheap to compute for all fourteen
and would either generalise the result or isolate it.

**Q-5 — Is there a composition law on paths?** If two paths meeting at a position compose to a
third, the Tree is a groupoid and "transformation" enters the operation list. Untested for 777 —
but **answered for the I Ching, and the answer is an asymmetry.** See Part 6.

**Q-6 — Does σ survive the unseeded rows?** σ was tested on Tree geometry, which is complete.
Its interaction with columns is testable only where those columns are seeded — rows 1–10 for most.

---

## Part 5 — O1 is dead *(2026-07-28)*

The first test in this project that was allowed to fail. It failed.

### What was claimed

**O1 — Involution.** "A structure admits an order-2 automorphism, and at least one attribution
column is equivariant under it." Proposed as a candidate operation general across traditions.

### Test 1 — how special is σ? *(null model)*

`Aut(Tree)` computed exhaustively over degree-preserving permutations: **order 2.** σ is the only
non-trivial automorphism the Tree has.

Then the null. 2000 random graphs generated by degree-preserving double-edge swaps from the
Tree's own edge set — same 10 vertices, same 22 edges, same degree sequence:

> **392 / 2000 = 19.6% admit a non-trivial automorphism.**

Having an involution is roughly a one-in-five event for a graph of this shape. **σ's existence is
not evidence of anything.** It is what a fifth of arbitrary rewirings would also give you.

### Test 2 — the I Ching, generated from its own definition

No text required: 64 hexagrams are the 64 six-bit strings, and the tradition's own two operations
are complement (flip every line) and inversion (reverse the order).

| | fixed points | |
|---|---|---|
| complement | 0 / 64 | |
| inversion | 8 / 64 | the palindromes |
| composed | 8 / 64 | |

The two commute, so ⟨complement, inversion⟩ ≅ **Klein four-group, order 4.**

`Aut(Tree)` ≅ Z/2, order 2. **The groups are not isomorphic.** There is no structure-preserving
correspondence to find, and the sizes (10 vs 64) admit no natural map either.

Worse for O1: the I Ching's involutions are **forced by the representation.** Any set of binary
strings has complement and reversal automatically. They are true of ASCII. They carry no
information about the I Ching specifically.

### Verdict

**O1 fails, and fails on the second criterion rather than the first.** It is satisfied by ~20% of
random graphs and by *every* binary encoding without exception. It discriminates nothing and
reduces nothing. A mechanism that cannot fail is not a mechanism.

Struck from the candidate list. Do not resurrect it in another vocabulary.

### What survives — and it is narrower

Not "has an involution." That is free. What is not free is:

> **an involution that an independently-sourced attribution respects.**

The elements partition the ten positions 3 + 3 + 3 + 1. Of the **16,800** labelled partitions of
that shape, exactly **32 are σ-stable** — P ≈ 0.0019, about 1 in 525. The corpus assignment is
one of the 32.

**Three caveats, all load-bearing:**

1. **Post-hoc.** The equivariance was noticed first and its rarity computed after. That inflates
   significance and there is no honest way to un-inflate it. The test should have been declared
   before looking. It wasn't.
2. **n = 1.** One column, one tradition.
3. **The comparison case cannot be run.** Testing this on the I Ching needs *attributions*, and
   the hexagram structure is derivable from definition while every attribution is textual. There
   is no I Ching edition in `sources/`. **Blocked on a source, not on analysis.**

So the surviving claim is not "passed." It is "interesting in one instance, and untestable
elsewhere until a second edition exists on disk."

### New gaps

**G-2 — No I Ching source on disk.** `sources/` holds *777* (both editions), *Liber AL* and *The
Book of Thoth*. A Zhouyi or Wilhelm/Baynes edition, checksummed in `guide/sources.yaml` like the
others, is what unblocks any attribution-level cross-tradition test.

**Partially addressed 2026-07-28.** The I Ching's *structure* is seeded — 64 hexagrams, 32
complement pairs, 28 inversion pairs — by `scripts/seed-iching-structure.ts`, which derives all of
it from the definition of a hexagram as six binary lines and cites nothing, because nothing needs
citing. `tests/corpus.test.ts` asserts the counts and **fails if any hexagram edge ever acquires a
777 citation**, since that would mean an attributional claim had crept in without a source.

Still blocked on the source: names, King Wen numbers, judgements, trigram meanings, and every
correspondence.

**What this did fix.** The corpus was a star — 7 of 192 edges did not touch Qabalah, and only one
tradition had internal structure, so cross-tradition claims were circular by construction. Now
**67 of 252 edges avoid Qabalah**, and two traditions carry real internal structure (Qabalah 76
internal edges, I Ching 60). The comparison has two sides for the first time.

**Q-7 — Is equivariance rare in general, or rare only here?** The 1-in-525 figure is for one
partition shape against one involution. Whether independently-sourced attributions typically
respect a structure's symmetries is the real question, and it needs more than one tradition to
even pose.

---

## Part 6 — the two objects are not alike *(2026-07-28)*

With the I Ching's structure seeded, the comparison can be made instead of asserted.

### The operation 777 does not have

A single moving line takes one hexagram to another. That relation is the **6-dimensional
hypercube Q6**: 64 vertices, every vertex of degree 6, 192 edges. It is seeded as `LINE_CHANGE`
and asserted in `tests/corpus.test.ts`.

This is the operation that makes the I Ching an oracle rather than a table — it can express
*this becomes that*. **777 has no equivalent.** Part 4 established the Tree is a DAG under
emanation with no directed cycle and no composition law: it can say what accompanies what, never
what turns into what.

So `transformation`, which sat on the operation list as *untested*, resolves as **present in one
tradition and absent in the other.** That is not a shared grammar. It is a difference in kind.

### The symmetry comparison

|  | Tree of Life | I Ching (Q6) |
|---|---|---|
| vertices | 10 | 64 |
| edges | 22 | 192 |
| degree | irregular, 3–8 | regular, all 6 |
| **\|Aut\|** | **2** | **46,080** |
| cycle rank | 13 | 129 |
| vertex-transitive | no | yes |

`|Aut(Q6)| = 2⁶ · 6! = 46080`, verified by exhaustive search at Q2, Q3 and Q4 before applying the
formula at n = 6.

**The Tree is almost rigid; the hypercube is almost fluid.** An automorphism group of order 2
against one of order 46,080 is not a difference of degree. Two objects whose symmetry groups
differ by a factor of twenty-three thousand are not projections of one generative structure in
any sense that does work.

This also retro-justifies striking O1. The Tree's single involution is one of 2; the I Ching's two
involutions are 4 elements out of 46,080, and both are *forced* by the binary representation.
Finding an involution in each was never evidence of anything.

### Standing verdict on the cross-tradition programme

Two traditions now carry real internal structure, so the question is finally askable. On the
evidence so far the answer is **no shared generative grammar**:

- their symmetry groups differ by four orders of magnitude
- one supports transformation, the other cannot express it at all
- the only operation both exhibit (involution) is free in both, for different reasons

The deflationary hypothesis from Part 5 — that recurrence across traditions reflects small-number
combinatorics and human memory limits rather than a common object — remains the cheaper
explanation and has not been dented.

**What would overturn this:** a non-trivial structure-preserving map between the two that nobody
drew by hand. None has been found, and the invariants above say none exists.

---

## What would change this document

A mechanism enters the basis by regenerating corpus it was not given. A gap closes by being
generated, or by being shown to rest on a source that says so. Nothing enters by resembling
something.
