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

**D-3 — The Emperor Scale is missing row 1.** Columns XV, XVI and XVIII cover rows 1–10; column
XVII covers 2–10. Kether has no Emperor-scale colour in the corpus. Unknown whether 777 leaves it
blank or the seeding dropped it. **Status: open, needs a source check.**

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

## What would change this document

A mechanism enters the basis by regenerating corpus it was not given. A gap closes by being
generated, or by being shown to rest on a source that says so. Nothing enters by resembling
something.
