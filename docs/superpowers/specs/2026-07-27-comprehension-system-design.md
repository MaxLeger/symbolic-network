# Comprehension System — Design

**Date:** 2026-07-27
**Status:** Awaiting approval (Phase 3)
**Scope:** `guide/` corpus + comprehension layer in `apps/SevenSevenSeven/`
**Governed by:** `docs/superpowers/specs/2026-07-27-learner-model.md`. Where this document and the learner model disagree, the learner model wins and this document changes.

---

## 1. Product constitution

Five rules. Anything that violates one is wrong regardless of how well it tests.

1. **The unit of content is a mechanism, not a node.** A reusable piece of machinery that generates many correspondences, taught across however many nodes it touches.
2. **Every beat attaches an idea to something visible on the Tree.** Two or three sentences, then the diagram moves. Text that cannot drive a visual change does not belong in a beat.
3. **No manufactured causation.** Every link declares whether it is derivation, shared table placement, or this app's reading. Where the sources give only parallel attribution, the app says only that.
4. **The app never claims the system is objectively true.** It teaches a language for organising perception. Symbolic interpretation is never presented as proof of external cause.
5. **Content validates machinery.** Format changes are driven by authoring real threads, never by architectural preference alone.

---

## 2. Learner model

Established, not hypothesised — see the governing document. Summary of what constrains this design:

| Dimension | Requirement |
|---|---|
| Entry | Whole architecture before any part |
| Delivery | Guided tour, Tree responds per beat; animation subordinate to explanation |
| Density | 2–3 sentences per beat, ~25 beats, diagram carries the load |
| Comprehension order | trace mechanism → contrast with opposite → recognise elsewhere → predict last |
| Links | Must declare kind; never invent a chain |
| Revisiting | Contextual first, exploration-triggered second, time-based lightly |
| Transfer | Four registers: decode, compose, name, contemplate |
| Persistence | Architecture is a permanent replayable mode, never onboarding |

---

## 3. Target cognitive progression

The brief's seven stages, mapped to what actually produces each transition.

| Stage | Produced by |
|---|---|
| 1 Recognition | The Architecture spine thread; the persistent map |
| 2 Function | Orientation beats — what this position does in the system |
| 3 Relationship | Link beats with declared kinds |
| 4 Mechanism | Completing a thread; meeting the same machinery a second time |
| 5 Prediction | Prediction beats, gated behind prerequisite threads |
| 6 Transfer | Transfer prompts in four registers |
| 7 Internalisation | Not engineered. Emerges or does not; the app does not claim it |

Stage 7 gets no feature. Claiming to deliver internalisation would be the same overreach as claiming a correspondence is objectively true.

---

## 4. Content model

### 4.1 Thread

The primary unit. An ordered sequence of beats teaching one reusable mechanism.

```yaml
id: thread.double-appearance-of-a-planet
title: The Double Appearance of a Planet
mechanism: >
  A planet occupies two distinct positions — as the sphere of a Sephirah and as
  the double letter of a Path — and different correspondences attach to each.
requires: [thread.architecture]        # prerequisite threads
touches: [chesed-qabalah, planet-jupiter, letter-kaph, path-21-kaph, metal-tin, ...]
transfer_registers: [decode, compose]
beats: [ ... ]
```

### 4.2 Beat

```yaml
- id: beat.4
  prose: |
    Tin is attributed at row 21, not row 4. The metal hangs off the letter
    Kaph, not off Chesed — and Chesed and tin never share a row.
  epistemic_mode: table_attribution
  tree:
    - action: traverse
      from: chesed-qabalah
      to: path-21-kaph
    - action: badge
      node: path-21-kaph
      glyph: "♃"          # Jupiter, reappearing in its second role
  links: [ ... ]
  evidence: [ ... ]
```

`prose` is capped at three sentences by validation. This is a hard limit, not a guideline: it is the learner requirement most easily eroded by an author with more to say.

### Beat voice: state, do not argue

**The prose states. The grammar qualifies.** A beat never defends its epistemics in words, because the visual grammar has already made them unfalsifiable — a zone with no arrow in it says nothing is derived, and saying so again in prose is both redundant and defensive.

Forbidden in beat prose: *that is all the table asserts* · *this is not yet a derivation* · *it does not mean* · *nothing here implies*. These were all present in the first pilot draft and all were the author distrusting the picture.

Write "Position 4 also holds the sphere of Jupiter." Do not write "Chesed and Jupiter share a row, but that is all it means."

The same rule produced Layer Zero's positive definitions, and it is the same principle: define by what a thing is, and let the drawing carry the rest.

### Where the grammar's protection ends

The grammar prevents false **relationships**. It does nothing about false **contents**.

An author can place an item in the wrong zone and every rule will pass — the arrows will be correctly anchored, correctly typed, correctly labelled, and the picture will be wrong. This happened during design: a draft diagram placed Water in position 4, where col. XI in fact attaches the elements to rows 11, 23, 31 and 32-bis, the Mother letter paths.

Zone membership is therefore an **evidence-bearing claim** like any other, and every item drawn in a zone requires its own cited locator. The grammar is not a substitute for checking the table.

### 4.3 Link — the load-bearing type

```yaml
- from: chesed-qabalah
  to: planet-jupiter
  kind: shared_key_scale_placement     # | direct_derivation | interpretive_explanation
  note: Both stand at row 4.
  evidence: [ev.777.col_vi.row4]
```

| Kind | Means | Example |
|---|---|---|
| `direct_derivation` | One attribution structurally or historically produces another | Jupiter → its double letter Kaph |
| `shared_key_scale_placement` | Symbols aligned in the same table row | Chesed and the sphere of Jupiter, both row 4 |
| `interpretive_explanation` | This app explaining a quality they appear to share | Why tin reads as Jupiterian |

`interpretive_explanation` is always rendered as the app's voice, visually distinct, never blended into a sourced claim.

### 4.4 Evidence

```yaml
- id: ev.777.col_lxxxi.row21
  source: src.crowley.777.revised.1955
  locator:
    scheme: liber_777_column
    column: LXXXI
    table: III
    key_scale: 21
  verification: claim_verified
  checked_by: claude
  checked_on: 2026-07-27
  quotation: null
```

**Verification states:** `unreviewed` → `locator_verified` → `claim_verified` → `quotation_verified`, plus `rejected`.

A locator can exist and not support the claim attached to it. `locator_verified` means the column and row exist; `claim_verified` means they say what the beat says. **The 2026-07-27 audit exists because that distinction was not enforced** — col. I genuinely exists and genuinely did not support "path 15 joins Chokmah to Tiphareth."

### 4.5 Concepts that are not graph nodes

The Abyss, the Pillars, the Lightning Flash, the Four Worlds, Daath.

**v1 decision: guide-only entities**, addressed as `concept.pillars`, referenceable by beats and by the map, not present in `data/graph.json`.

Rationale: the correspondence schema encodes *things that carry correspondences*. The Pillars carry none — they are a reading of the arrangement. Adding them as nodes would require a new `Category`, changes to Zod and Swift in lockstep, and would put a structural overlay into a table of attributions.

**Evidence that would justify promotion:** if a concept must become a traversal target (routing through the Abyss), or must itself carry cited correspondences, it belongs in the graph. Revisit at that point, not before.

**The Pillars have now met that test.** The rationale above claimed they "carry none — they are a reading of the arrangement." That is false. **Col. XII prints a plane and a pillar for every Sephirah** as table data: Kether 1st Plane Middle, Chokmah 2nd Right, Binah 2nd Left, and so on to Malkuth 7th Middle — four Middle, three Right, three Left, matching the app's `TreeLayout` coordinates exactly.

So pillar membership is a cited attribution, not an editorial overlay, and the stated promotion criterion is satisfied. Two ways forward, and this is a decision to be taken rather than assumed:

- **Node metadata** on each Sephirah (`plane`, `pillar`). No schema change, no new `Category`, and correct if the pillar is understood as an attribute of the Sephirah.
- **Three Pillar nodes** plus a new `Category` case, which means Zod and the Swift enums changing in lockstep. Correct if a pillar must itself carry correspondences or be a traversal target.

Metadata is the smaller, likelier-right answer for v1. Recorded here because the earlier rationale was wrong and should not be quietly inherited.

### 4.6 Storage format

**One YAML file per thread**, in `guide/threads/`, plus `guide/sources.yaml` for the registry.

Chosen over Markdown-with-frontmatter deliberately. Prose is 2–3 sentences per beat; **structure dominates content by volume.** Every beat carries tree actions, typed links, and evidence references, all of which must validate. Markdown would put the validated majority into frontmatter and leave a sentence in the body. YAML block scalars keep the prose readable while the structure stays first-class.

```
guide/
├── sources.yaml              — edition registry
├── concepts/                 — non-node structural entities
└── threads/
    ├── architecture.yaml     — the spine
    ├── double-appearance-of-a-planet.yaml
    ├── malkuth-and-manifestation.yaml
    └── heh-tzaddi-contested.yaml
```

---

## 5. Source registry

`guide/sources.yaml`, one entry per edition, following the brief's required fields:

```yaml
- source_id: src.crowley.777.revised.1955
  work_id: work.crowley.777
  author: Aleister Crowley
  title: 777 Revised
  source_type: printed_edition_electronic_transcription
  tradition: Thelemic
  editor: "T.S. (Celephais Press)"
  publisher: Neptune Press (1955); Celephais Press electronic text (2003)
  year: 1955
  edition_id: celephais-2003
  canonical_locator_scheme: liber_777_column
  provenance: archive.org/aleister-crowley-777-revised, OCR _djvu.txt
  local_file: sources/777-revised-1955.txt
  sha256: 9dfd5acd0faec5cd90cb432c61130ab2dc3bf0f4e2f7f1f7b89d294ba3d01bf4
  verification_notes: >
    OCR. Table blocks legible but noisy. Any quotation requires a second pass
    against page images before shipping. The 1955 editorial apparatus and the
    2003 Celephais annotations are separately authored and must be attributed
    to their editors, not to Crowley.
```

Source IDs are **stable strings validated against this registry**, not a closed Swift enum. The bibliography will grow; a compile-time enum would make every addition a code change.

### Verified column identities

Established 2026-07-27 and already applied to all 108 edges:

| Column | Heading |
|---|---|
| I | The Key Scale |
| II | Hebrew names of Numbers and Letters |
| VI | The Heavens of Assiah |
| XI | The Elements, with their Planetary Rulers |
| XIII | The Paths of the Sepher Yetzirah |
| XIV | General Attributions of the Tarot |
| XXXVIII | Animals, Real and Imaginary |
| XXXIX | The Plants |
| LXXXI | Metals (Table III) |

### Locator schemes

```yaml
scheme: liber_777_column     # column, table?, key_scale
scheme: chapter_verse        # chapter, verse
scheme: named_heading        # part?, heading
```

Schemes are per-source and validated structurally. A free-form citation string is not acceptable — that is what produced the audit.

### Missing sources

*Magick in Theory and Practice*, *The Vision and the Voice*, a *Sepher Yetzirah* translation, and Golden Dawn material are **not yet acquired**. Threads may not cite them.

**Rule:** an unacquired source means an **absent beat**, never a hedged one. §16.7 fails release on any `unreviewed` shipping claim, so a gap is stated in the thread's own text rather than papered over. A visible hole is honest; a hedged claim invites the reader to trust it anyway.

### Per-source verification ceiling

Sources differ in how far they can be trusted, and the registry says so explicitly:

```yaml
max_verification: claim_verified   # this source can never reach quotation_verified
```

Validation refuses any evidence whose state exceeds its source's ceiling. This prevents the most likely future error: an author quoting confidently from a text whose wording is known to be damaged.

### src.crowley.book_of_thoth — acquired 2026-07-27, with a ceiling

```yaml
- source_id: src.crowley.book_of_thoth.weiser_1995_ocr
  work_id: work.crowley.book_of_thoth
  author: Aleister Crowley
  title: The Book of Thoth (Egyptian Tarot)
  source_type: ocr_of_web_transcription_conservatively_cleaned
  tradition: Thelemic
  publisher: Samuel Weiser (1995 printing; first published 1944, edition of 200)
  year: 1944
  edition_id: weiser-1995-ocr-cleaned
  isbn: 0-87728-268-4
  canonical_locator_scheme: named_heading
  local_file: sources/book-of-thoth-weiser-1995-ocr-cleaned.txt
  sha256: 3a292aea96f43bbb23ce02b4419b8f85803dabad49e2f5e153972f4a8e5d0d99
  upstream_sha256: 921e353d12fe8073bff75a64cc82c01f72881f1ec3d55dd887b2122e2edf3a03
  max_verification: claim_verified
  provenance_warning: >
    Supplied via a directory explicitly labelled untrusted. The derivative is
    internally consistent and conservatively made — four explicit OCR
    corrections, ambiguous readings and table layout preserved, upstream MD5
    and SHA-1 verified against archive metadata — but its chain of custody was
    not established by this project.
  verification_notes: >
    OCR of an HTML transcription that was itself only partly proofread. Visible
    damage throughout: "Ail these Wheels", "revolvmg", "Anes" for Aries, "eadi"
    for each, and the Hebrew Tzaddi rendered as a bare "x". Substance is legible
    and citable; wording is not. Hence the claim_verified ceiling — this source
    can support what Crowley argued, never what he literally wrote.
```

**Consequence for the Heh/Tzaddi pilot: unblocked.** The Book of Thoth account is present and rich — Crowley's own narrative of asking "Have I got these attributions right?", the interpolated answer, the years of failure, and the eventual solution. It independently confirms the verse as **AL I:57**, a third witness alongside both editions of 777.

It also supplies the material for the thread's hardest beat. Crowley writes that Tzaddi is The Emperor and "therefore the positions of XVII and IV must be counterchanged", then observes that the Star is referred to Aquarius and the Emperor to Aries, and that "Aries and Aquarius are on each side of Pisces." Whether the zodiacal signs travel with the cards or stay with the letters is **not settled by this passage**, and commentators disagree. The pilot must present the primary text and mark the question `disputed_interpretation` rather than resolve it. This is the beat that will prove whether the link taxonomy earns its cost.

---

## 6. Epistemic modes

Per beat, distinct from per-link kinds:

`primary_source_statement` · `table_attribution` · `inherited_tradition` · `crowley_revision` · `editorial_explanation` · `teaching_analogy` · `disputed_interpretation` · `graph_derived_observation` · `practical_exercise`

The interface exposes these as a quiet marker, not a banner. The requirement is that a reader can always tell which voice is speaking; the requirement is not that they be reminded constantly.

### Three claim types, three standards

One standard was being applied to three different kinds of claim, and it made the interpretive layer timid to no purpose.

| Claim | Example | Verified by |
|---|---|---|
| **Attributional** — what a source says | "777 assigns tin to row 21" | The edition. Citation discipline applies in full; this is the class the author fabricates fluently |
| **Structural** — what is true of the corpus | "Col. X is the triangular numbers"; "Malkuth receives exactly one path of each letter class" | Computation over `data/graph.json`. **No citation required or appropriate** — these are run, not looked up |
| **Interpretive** — what the shape suggests | "Chesed and Geburah are one force at two temperatures" | Nothing. It is a reading, and it is marked as one |

Structural claims had been held to a bibliographic standard they cannot meet and do not need. They require a *reproducible computation*, which is a stronger guarantee than a page reference: it can be re-run against the current corpus and will fail if the data changes underneath it.

### Interpretation is first-class, and it is not hedged

`interpretive_explanation` and `editorial_explanation` were being treated as last resorts. They are not. They carry the reading that makes the material teachable, and a marked interpretation should be **stated plainly and boldly** rather than qualified into uselessness.

The marking is what makes the boldness safe. An unmarked claim has to be cautious because the reader cannot tell whose voice it is. A marked one can say the striking thing, because the reader already knows it is a reading and can take it or leave it.

**What the marking does not license:** presenting an interpretation as what a source says, or as objective fact about the world. The boundary in §14 is unchanged. What changes is that inside the interpretive register the writing stops apologising.

---

## 7. Concept dependency map

Derived from the learner-model sequence, not invented here.

```
Layer Zero — position · path · slot · placed-together vs follows-from
  → Tree geometry
  → the ten Sephiroth
    → emanation and the Lightning Flash
      → the three pillars and equilibrium
        → the 22 Paths, and 10 + 22 = 32
          → Hebrew letters as operators
            → Mother / Double / Simple
              → elements, planets, zodiac
                → Tarot placement
                  → correspondence as method
                    → Golden Dawn inheritance
                      → Crowley's revisions
                        → contested attributions
                          → limits of symbolic equivalence
```

Gematria, the Four Worlds, Tetragrammaton, the Abyss, and Daath attach as branches off "correspondence as method" rather than sitting on the spine. This ordering is a hypothesis that the three pilots will test.

---

## 8. Selected communication mechanism

**Threads as the content unit (Model C), rendered as annotated motion on the Tree (Model A), with a typed evidence stack available on demand behind any beat (Model B, demoted).**

Each answers a different question: C what the unit is, A how a beat is delivered, B how a claim is checked. See §17 for what was rejected and why.

The Architecture tour is simply `thread.architecture` — the spine. Replay-by-section comes free because sections are beats.

### The canonical views

777 is a matrix. Rows are the Key Scale 0–32, columns are correspondence classes, every fact is a cell address. That is the source's own organisation, and the display system is built from slices of it rather than from bespoke diagrams.

**Every beat declares exactly one view.** There are four, plus one modifier.

| View | Shows | Legal relation verbs |
|---|---|---|
| `row` | One Key Scale row across its columns | none — the row *is* a zone |
| `column` | One column down all 32 rows | none |
| `tree` | Rows 1–32 in canonical space; position carries meaning | none |
| `chain` | A traversal crossing rows | `derive`, `interpret`, `forbid` |
| `group` | Labelled boundary over a set — a modifier, not a view | — |

**Arrows exist only in `chain`.** `row`, `column` and `tree` are stative: they show what is assigned where, never what produces what. A row view needs no relation verb at all, because the row is itself the zone and everything drawn inside it is thereby stated to be assigned together. This is not a convention imposed on authors; it falls out of the structure, and it means the view enforces the grammar before the link typing does.

```yaml
view: chain
lanes: [4, 21]
```

### Navigation: Tree is home, matrix is a mode

The Tree remains the persistent anchor and the default surface. The matrix is entered — from any row band in a chain view, from a column reference in a beat, or from the map — and returned from.

**Known risk, accepted deliberately.** The Tree is a projection of the row axis alone and structurally cannot display columns. Making it home therefore risks the column axis becoming second-class, and correspondence-as-mechanism never acquiring a permanent home.

**Mitigation, required:** the architecture tour's final beat — correspondence as the mechanism linking the layers, per the learner-model sequence — takes place *in matrix mode*. Columns are introduced as the tour's destination rather than as a utility drawer. A reader who completes the spine thread has been to the matrix and knows what it is for.

### Actions, scoped by view

Declarative, so beats stay data. Attention and notation verbs are legal in every view; relation verbs are gated by the table above.

**Attention:** `highlight(ids)` · `dim(ids)` · `isolate(ids)` · `traverse(from, to)` · `reset`

**Notation:** `badge(node, glyph)` · `annotate(node, text)` · `group(ids, label)` · `lane(key_scale_row, label)`

**Relation:** `derive(from, to, label)` · `interpret(from, to, label)` · `forbid(a, b, label)`

`traverse` makes the Chesed/tin lie hard to tell, because the highlight visibly *leaves* row 4. The relation verbs make it impossible to draw.

### The visual grammar is bound to the link taxonomy

Each link kind has exactly one rendering, and **the renderer reads the kind off the link — the author never picks the arrow.**

| Link kind | Rendering | Why |
|---|---|---|
| `direct_derivation` | Solid line, **arrowhead** | Directional: one thing produces another |
| `shared_key_scale_placement` | **No mark at all — co-presence in a zone** | There is no relationship *between* the symbols. The fact is that both were assigned to one position, which containment already states |
| `interpretive_explanation` | Dashed line, arrowhead, distinct hue | Directional but editorial — this app's reading, not the source's |

**Two primitives: a zone contains, an arrow derives.** Everything else follows.

**Shared placement is rendered by absence**, and that is the strongest form the rule can take. A connector drawn between two symbols asserts a relationship between *them*; but symbols in one row have no relationship to each other, only a common container. Since shared placement has no ink of its own, it cannot be drawn to look causal even by accident.

This also removes a redundancy. An earlier draft rendered shared placement as a bracketed tie *inside* a lane — the lane and the tie stating the same fact twice. The lane **is** the zone. The tie is deleted.

**Consequence:** any line at all means derivation. The reader does not have to notice whether a small arrowhead is present; the presence of a connector is itself the signal.

**Zones render green; arrows render gold.** The two primitives are distinguished by hue as well as form, so a glance separates containment from derivation before any label is read.

### Arrows anchor to items, never to zones

An arrow leaving a zone boundary asserts that *the position itself* produces the target. That claim is almost always false and is never what the sources say.

In the Chesed chain the arrow starts at **Jupiter**, not at position 4. Chesed has no double letter; Jupiter does. Anchoring to the item makes the picture state which occupant of the position performs the derivation, and it is the difference between a true diagram and a plausible one.

**Validation rule:** an arrow endpoint must resolve to an item, never to a zone or lane. A beat whose arrow anchors to a container fails.

### `predict` — the one verb that may point at nothing

Prediction asks the reader to supply an endpoint, so a prediction beat necessarily draws an arrow to something unknown. That collides with the anchoring rule, and the collision is real: authoring the first pilot produced a beat that could not validate.

The resolution is a fifth relation verb rather than a loosened rule. `predict(from, to, label)` accepts the reserved token `?` as an endpoint. No other verb may, and a beat containing `predict` must carry an `answer` block. Prediction is the single case where an unknown endpoint is the point rather than a defect, and confining the token to one verb keeps every other arrow strict.

```yaml
- {action: predict, from: letter-daleth, to: "?", label: "is assigned the metal"}
answer: {row: 14, item: metal-copper, evidence: [ev.777.col_lxxxi.row14]}
```

This was found by the validator on the real corpus, not by review — which is the argument for building the validator before the rest of the content.

### Arrows carry the name of their relationship

An unlabelled arrow says only "produces," which is too coarse. Each arrow is labelled at its midpoint with the specific relationship, in plain language, chosen case by case: *has the double letter*, *is assigned the metal*, *is the sphere of*.

The label is authored per link rather than derived from `relationship_type`, because the graph's enum is a storage category and the label is an explanation. `RULES` is accurate and teaches nothing; "is assigned the metal" teaches. Where an edge carries `inverse_label`, an arrow drawn against the edge's stored direction uses it.

This also keeps the epistemics honest at a finer grain than the link kind alone. Two `direct_derivation` arrows can assert quite different things — one a structural entailment, one a historical attribution — and the label is where that difference becomes visible.

`forbid(a, b, label)` renders the crossed-out arrow explicitly — used to teach the absence of a link, and as the visual form of a falsification puzzle (§18.2).

With containment as the grammar, a falsification puzzle becomes sharper: draw an **arrow between two symbols that merely share a zone**, and ask what is wrong with the picture. The reader is looking for a line that should not exist at all, rather than inspecting an arrowhead. A drawn line is a claim; the question is always whether the sources support making it.

### Group boxes and lanes

`group(ids, label)` draws a labelled boundary around a set — the seven Doubles, the three Mothers, a pillar. `lane(key_scale_row, label)` draws the horizontal band of a Key Scale row.

Lanes matter more than they look. Rendering row 4 and row 21 as separate bands makes "these are different rows" a fact of the picture rather than a claim in the prose, and it is what lets a reader *see* that Jupiter appears twice.

---

## 9. Learning loop

The brief's ten steps, filtered against the learner model:

| Step | Verdict |
|---|---|
| Encounter | Yes — node click or thread entry |
| Orient | Yes — the beat's prose |
| Observe | Yes — the tree action |
| Relate | Yes — typed links |
| Compare | Yes — inside the thread, not a separate feature |
| Predict | **Gated** — only after prerequisite threads are complete |
| Reveal | Yes — paired with prediction |
| Synthesize | **Optional, never blocking** |
| Transfer | Yes — four registers |
| Revisit | Yes — contextual first |

Synthesis prompts must never gate progress. "Restate this in your own words" as a required step is homework, which the learner model rejects.

---

## 10. Graph and content interaction

- `data/graph.json` remains the single source of truth for correspondences, written only by the TypeScript side. **The app never writes.**
- Guide content is a separate corpus keyed to node ids, which are stable and idempotent under reseed.
- No long-form prose enters `notes`. `notes` is a citation field.
- The guide may reference graph nodes; the graph never references guide content.

---

## 11. Interface behaviour

**Architecture mode** — permanent, replayable per section, skippable. Not first-run-only.

**Thread player** — beat prose in a panel, Tree responding beside it. Forward, back, and jump-to-beat. Exiting mid-thread leaves the Tree where the thread left it.

**Matrix mode** — the row and column views. Entered from a row band, a column reference, or the map; always returns to the Tree. Column view is the one surface that teaches a column's own voice, and it is the only place the reader can read downward.

**Node detail** — gains a "mechanisms passing through here" section listing threads that touch this node.

A caution about this surface: node detail slices across rows *and* columns at once, and is therefore the only view with no counterpart in 777. It is convenient, and its shape was not dictated by the material — which is the likeliest reason the app currently reads as a wiki. It stays, but it is not the primary surface and beats do not use it.

**Evidence expander** — any beat or correspondence row expands into the typed claim stack with locators and verification states.

**The map** — the persistent annotated overview. Home base. Reachable from anywhere; shows which mechanisms have been walked.

**Verification visibility** — an `unreviewed` locator is visibly unreviewed. This is not an edge case; it is the default state of everything not yet checked.

---

## 12. Search

Must find **"Thoth"** — the concrete failure that started this. Search extends to thread titles, mechanism descriptions, concept names, and beat prose, in addition to the existing node fields.

Results are grouped by kind (nodes, mechanisms, concepts) rather than flattened, because "Thoth" should return the deck, the Egyptian god, and the threads discussing Crowley's Tarot as visibly different things.

---

## 13. Transfer

Prompts are tagged with one of four registers and the reader may filter or rotate:

`decode` (structure in work consumed) · `compose` (structure in work made) · `name` (vocabulary for existing intuitions) · `contemplate` (states, decisions, the shape of a day)

Transfer prompts are **invitations to interpret**, never assertions. A prompt may ask "where have you seen a Chesed/Geburah pair?" It may never say that seeing one means anything beyond the reading.

---

## 14. Boundaries against overinterpretation

- The app never states that a symbolic correspondence proves an external cause, predicts an outcome, or reveals a hidden force.
- Coincidence is never evidence.
- The `contemplate` register carries the strongest framing discipline, being nearest the line.
- Disputed material always shows all documented readings. The existing app already does this for edges; prose must match that standard, not fall below it.

---

## 15. Authorship workflow

Per Max's staged hybrid:

1. **Co-author three heterogeneous pilots in session.** Claude pulls and quotes verified local sources and proposes each beat; Max judges whether it produces comprehension.
2. **Implement and test the complete interaction** against those three.
3. **Extract the authoring standard** from what worked.
4. **Claude drafts later threads** from the verified corpus.
5. **Max reviews** against both the sources and the established comprehension standard.

**Machinery and content are not separated.** The content is what reveals whether the machinery is correct.

### The three pilots

| Thread | Tests |
|---|---|
| **Chesed / Jupiter / tin** | Parallel attribution vs. derivation, link typing, contrast with Geburah |
| **Malkuth** | Whole-system orientation, emanation, elemental manifestation, return to architecture |
| **Path 15 / Heh / Emperor–Star** | Historical inheritance, Crowley's revision, contested evidence, competing readings |

Deliberately heterogeneous. A single pilot would overfit the content system to one shape of correspondence.

---

## 16. Validation

Automated, failing the build:

1. Thread and beat IDs unique.
2. Every `touches` and link endpoint resolves to a real node in `data/graph.json`.
3. Every `source` resolves in `guide/sources.yaml`.
4. Every locator structurally valid for its scheme.
5. Every tree action references resolvable nodes; every action verb is in the vocabulary.
6. Every internal thread/concept reference resolves.
7. **Every shipping beat has claim-level verification.** `unreviewed` fails release.
8. `[Needs Primary Source Verification]` anywhere fails release.
9. Quotations match the cited edition byte-for-byte.
10. Disputed interpretations retain every documented reading.
11. `prose` is at most three sentences.
12. Search finds "Thoth" through guide content.
13. Pilot threads run end to end against the real graph.
14. **No guide operation writes to `data/graph.json`.**

### Human review checklist

Automation cannot judge these:

- Does the beat actually illuminate, or does it merely restate the correspondence?
- Does the tree action show the argument, or just decorate it?
- Is `interpretive_explanation` honest about being this app's reading?
- Does the source genuinely support the nuance claimed, not merely the fact?
- Would a knowledgeable reader recognise the tradition attribution as fair?
- Is anything smoothed into false confidence where the record is ambiguous?

---

## 17. Rejected alternatives

| Rejected | Why |
|---|---|
| Ledger as the primary surface | The brief's named failure mode — "a database browser with more text." Honest, unteaching, and contradicts "attached to something visible and spatial." |
| Essay-shaped guidebook | Killed by the density answer. My own original handoff brief assumed this and was wrong. |
| Node entries as the content unit | Cannot teach a mechanism spanning nodes, which is the stated primary comprehension route. |
| Flashcards, spaced repetition, streaks, XP, daily goals, completion percentages | Extrinsic reward replaces the goal — it makes people good at the app rather than at the system. Revisiting is contextual. Intrinsic progression is adopted instead; see §18. |
| Prediction as an engagement hook | Prediction is a late instrument. Early prediction is a coin flip and teaches nothing. |
| Single pilot (Chesed/tin only) | Max's catch: overfits the content system to one shape of correspondence. |
| Promoting all structural concepts to graph nodes | Puts a reading of the arrangement into a table of attributions. Revisit only on the stated evidence. |
| Required synthesis before progressing | Homework. Blocks curiosity. |

---

## 18. Progression model

Intrinsic only. No points, no streaks, no timers, no daily goals, no completion percentages. The reward for understanding something is that you can now see something you could not see before, and the app makes that visible.

### 18.0 Layer Zero — the grammar, before any content

Tier 0 assumed the reader already knew what *kind of thing* a Sephirah is. Layer Zero teaches that, and nothing else.

**No vocabulary from the tradition appears in Layer Zero.** No Hebrew, no planets, no numbers, no names, no Crowley. Positions are unlabelled circles; paths are lines; vocabularies are plain shapes. The reader learns the grammar on empty forms and only then meets the content that fills them.

Three distinctions, specified by Max:

1. **A Sephirah is a position or function** within the system — defined by what it does and where it sits, not by whatever occupies it.
2. **A Path expresses a relationship or transition** between positions. It is not a place; it is how one position passes into another.
3. **A correspondence places different symbolic vocabularies into related structural slots.** It does not necessarily mean one symbol causes another.

A fourth beat follows from the third: *sometimes* one attribution genuinely does produce another, and that is a different and stronger claim, drawn differently. This is where the tie and the arrow are introduced — on abstract shapes, before any real correspondence is shown.

**Why this placement matters.** The link taxonomy was previously scheduled to arrive at tier 5, alongside falsification. Putting it at Layer Zero makes it *the definition of the word "correspondence"* rather than a caveat added later. The epistemic discipline stops being a rule imposed on the material and becomes what the subject is. Every later beat is then practice at a distinction the reader met in the first two minutes.

This precedes the tour sequence in the learner model; it does not alter it. The tour still opens on the ten Sephiroth as the primary structure — but by then "Sephirah" means something.

### 18.1 Tiers are derived, not authored

The order comes from the Key Scale and the §7 dependency map. It is not a curriculum somebody designed; it is the structure of the material made legible.

| Tier | Gained | Unlocks |
|---|---|---|
| **0 — Layer Zero** | **Position, path, slot; placed-together vs follows-from** | **the vocabulary of every later beat** |
| 0b | The 32 positions exist; the Tree's shape | everything |
| 1 | The ten Sephiroth as **functions** — what each does | reading any Sephirah column |
| 2 | The Lightning Flash — why that order | emanation arguments |
| 3 | Pillars and equilibrium — why those columns | contrast pairs |
| 4 | Paths as connections; 10 + 22 = 32 | the path system |
| 5 | **Mother / Double / Simple** | the generative turn |
| 6 | Elements, planets, zodiac attaching *via letter class* | Chesed/tin becomes forced |
| 7 | Tarot placement | the Heh/Tzaddi dispute |
| 8 | Correspondence as method — reading a column downward | generative use |
| 9 | Contested attributions; limits of symbolic equivalence | judgement |

**Tier 5 is the hinge.** 3 Mothers + 7 Doubles + 12 Simples = 22. Once that lands, whole classes of attribution become derivable rather than memorisable, and the system stops being lookup. Tin attaches at row 21 because Kaph is a *double*, doubles carry planets, and metals follow planets. Below tier 5 that link is arbitrary; at tier 5 it is forced.

### 18.2 Two mastery instruments, inverse to each other

**Falsification (primary).** The app presents several derivations, one of which manufactures causation from what the sources give only as parallel attribution. The reader identifies it. This tests the project's own hardest constraint, from the destructive side.

**Prediction (constructive counterpart).** "Netzach is Venus; Venus's letter is a double; so where does Netzach's metal attach?" The reader reasons forward from the machinery.

The two are deliberately paired: one constructs a link, the other destroys an invalid one, and both exercise the same competence. Neither is scored.

**Gating.** Prediction stays locked until the prerequisite threads are complete — per the learner model, an early prediction is a coin flip and teaches nothing. Falsification unlocks at tier 5, when the reader first has enough structure to tell a derivation from a coincidence of placement.

### 18.3 Where false chains come from

Two sources, and the second matters for project risk:

1. **Authored distractors** — hand-written, plausible, wrong.
2. **Generated from the graph.** The corpus already types every link. A false chain is produced mechanically by taking a `shared_key_scale_placement` link and presenting it as `direct_derivation`. This needs no authoring and scales indefinitely.

The second discharges the largest risk in this design — the authoring cost of Model C — for the mastery layer at least.

**Sound chains must appear in every falsification set.** If every drawn chain is wrong, the reader learns to answer "wrong" without reading, and the instrument tests nothing. A meaningful proportion of items must be correctly-typed links whose right answer is "this is sound." Recognising a valid derivation is the same skill as rejecting an invalid one, and without both the format degrades into pattern-matching on the question rather than the diagram.

**Framing discipline.** A false chain is always presented as a *candidate for judgement*, never asserted. On reveal, the app shows the true typing with its sources. The app must never state a false chain in its own voice outside a puzzle frame.

**The canonical first puzzle** is the real error: "Chesed, Jupiter and tin all share row 4." It was written into this project's own data on 2026-07-26, shipped, described to the user as sourced, and caught only when the editions were finally opened. It is the best available demonstration that the skill is worth having.

### 18.4 Progress display

The persistent map is the progress display. Positions worked light up; tiers reached change what the map annotates. There is no separate progress UI, no number anywhere, and the Tree filling in is the whole of it.

### 18.5 Failure

A missed prediction or falsification routes to the beat explaining the mechanism that was missing. Nothing is lost, nothing is scored, nothing is retried under pressure. Failure is a routing signal.

---

## 19. v1 scope

- `guide/` corpus: sources registry, thread and concept schemas, validation.
- `thread.architecture` — the spine, ~25 beats, matching the learner-model sequence.
- Three co-authored pilot threads.
- Thread player with the tree action vocabulary.
- Evidence expander with verification states.
- Persistent annotated map.
- Search extended to guide content.
- Transfer prompts in four registers.
- Prediction beats, gated behind prerequisites.
- Progression model: derived tiers, Tree-as-progress-display, falsification puzzles generated from typed links, prediction as their constructive counterpart.

## 20. Deferred

- Threads beyond the spine and the three pilots.
- Sources not yet acquired, and every claim depending on them.
- Contextual revisiting beyond "this node lies on a thread you have walked."
- Any promotion of structural concepts into the graph.
- iOS.
- Authoring tools — threads are hand-written YAML in v1.
