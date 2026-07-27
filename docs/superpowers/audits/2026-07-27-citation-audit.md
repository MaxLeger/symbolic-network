# Citation Audit — Phase 0

**Date:** 2026-07-27
**Auditor:** Claude (Opus 5)
**Verdict:** 106 of 108 edge citations carry a wrong or overclaimed locator. The correspondences themselves appear sound; the citations pointing at them do not.

---

## Provenance disclosure

The 31 distinct citation strings in `data/graph.json` were written on 2026-07-26 during the path-seeding run (`scripts/seed-paths.ts`, commit `5381bfc`). **They were generated from model memory. No edition of 777 was consulted.** They were then described to the user as "every edge cites its 777 column," which was accurate about the data's shape and misleading about its provenance.

This audit is the first time any edition has actually been inspected.

---

## Editions consulted

| ID | Work | Edition | Provenance | Local file |
|---|---|---|---|---|
| `src.crowley.777.1909` | *777* (Prolegomena Symbolica ad Systemam Sceptico-Mysticæ Viæ Explicandæ…) | 1909, Walter Scott Publishing | archive.org `aleister-crowley-liber-777`, OCR `_djvu.txt` | `sources/777-1909-liber777.txt` |
| `src.crowley.777.revised.1955` | *777 Revised* | 1955 Neptune Press; Celephais Press electronic text, 2003, ed. T.S. | archive.org `aleister-crowley-777-revised`, OCR `_djvu.txt` | `sources/777-revised-1955.txt` |
| `src.crowley.liber_al.hermetic` | *Liber AL vel Legis* | Hermetic Library transcription | hermetic.com/crowley/libers/lib220 | `sources/liber-al-vel-legis.html` |

SHA-256 checksums recorded in `sources/` (gitignored). Both 777 texts are OCR and must be treated as such: the table blocks are legible but noisy, and any quotation taken from them needs a second pass against page images before it ships.

**Copyright note.** *777* (1909) and *Liber AL* (1904) are public domain. *777 Revised* (1955) is posthumous; Crowley died in 1947, so his own text cleared in life+70 jurisdictions in 2018, but the 1955 editorial apparatus and the 2003 Celephais annotations are separately authored and must be attributed to their editors, not to Crowley. The editor of the electronic text signs as "T.S." and his notes are visibly distinct from Crowley's.

---

## Table I column headings, as printed

From `777 Revised`, Table I header row:

```
I.        II.*                    III.              IV.*                        V.*
Key       [Hebrew] Names          English of        Consciousness               God-Names
Scale.    of Numbers and Letters. Col. II.          of the Adept.               in Assiah.
```

And from the explanatory sections:

- **COLUMN I: THE KEY SCALE**
- **COLUMN XXXVIII: ANIMALS, REAL AND IMAGINARY**
- **COLUMN XXXIX: PLANTS, REAL AND IMAGINARY** (confirmed by the Table I continuation block, which prints XXXVIII and XXXIX side by side under those headings)
- **COLUMN XLI: MAGICAL WEAPONS**

---

## Findings

### F1 — `Crowley, 777, col. IV` is wrong. 22 edges.

Used on every Path → Hebrew letter edge, asserting col. IV is the Hebrew letter column.
**Col. IV is "Consciousness of the Adept."** The Hebrew letters are in col. II.

### F2 — `Crowley, 777, col. V` is wrong. 23 edges.

Used on every Path → Tarot trump edge and on the four elemental edges, asserting col. V is Tarot.
**Col. V is "God-Names in Assiah."** The Tarot column is elsewhere: the Celephais editor's note lists the Zodiac/Tarot-derived columns as "VI-VIII, XI, XIV-XX, XXII-XLVII, XLIX, CXXXVII-CLXXIV, CLXXVII-CLXXXIII and CLXXXVI." The exact Tarot column has not yet been pinned down.

### F3 — `Crowley, 777, col. XXXVIII` is wrong. 7 edges.

Used on every Planet RULES Metal edge, asserting col. XXXVIII is metals.
**Col. XXXVIII is "Animals, Real and Imaginary."**

### F4 — `Crowley, 777, col. XXXIX` is wrong. 7 edges.

Used on every Sephirah ↔ Planet edge, asserting col. XXXIX is planets.
**Col. XXXIX is "Plants, Real and Imaginary."**

### F5 — `Liber AL vel Legis II:57` is the wrong chapter. 2 edges.

The verse is **Liber AL, cap. I, v. 57**, confirmed independently in both editions:

> "Liber AL, cap. I, v. 57 includes the statement: 'All these old letters of my Book are aright: but צ is not the Star.'"

This error was also repeated verbatim to the user in conversation and in the commit message for `5381bfc`.

### F6 — `Crowley, 777, col. I` is overclaimed. 44 edges.

Used on every Path → Sephirah terminus edge, phrased as "col. I — path 15 joins Chokmah to Tiphareth."
**Col. I is the Key Scale**, correctly identified — but it is a column of numbers 0–32. It establishes that the paths are numbered 11–32. It does *not* state which Sephiroth any path joins; that comes from the Tree diagram, not from col. I. The locator is right and the claim attached to it is not supported by it. This is precisely the failure mode the brief's `locator_verified` vs `claim_verified` distinction exists to catch.

---

## What survived verification

### V1 — The Tzaddi/Star revision is correct, including its direction.

Crowley's New Comment on AL I:57, quoted in both editions:

> "Tzaddi is the letter of The Emperor, the Trump IV, and He is the Star, the Trump XVII. Aquarius and Aries are therefore counter-changed, revolving on the pivot of Pisces, just as, in the Trumps VIII and XI, Leo and Libra do about Virgo."

The seeded graph has exactly this: `path-15-heh → tarot-17-star` and `path-28-tzaddi → tarot-4-emperor`, both `Thelemic`, weight 0.9, coexisting with the Golden Dawn baseline at 1.0. The seed script's comment deliberately confined the swap to path→trump because the letter-versus-sign question is disputed; the Celephais editor's note takes the same care, specifying that lines 15 and 28 exchange only on Zodiac- or Tarot-derived columns, "not all columns throughout as the editors of 777 Revised state."

### V2 — Structural data is sound.

Tree topology (22 paths, termini, degrees), letter classes (Mother/Double/Simple), and gematria values verify independently. Kether 620, Chokmah 73, Binah 67, Chesed 72 all compute correctly from their letters.

### V3 — The corpus is conventional.

The attributions match the standard Golden Dawn set as transmitted. The problem is not that the graph says false things about the system. The problem is that it points at the wrong places in the book.

---

## Required remediation before any comprehension content is authored

1. **Pin the real column numbers** for Hebrew letter, Tarot trump, planet, and metal by reading Table I and its continuations directly, rather than inferring from the explanatory sections.
2. **Correct all 108 `notes` values** through the TypeScript authoring side, never by hand-editing `graph.json`.
3. **Fix `II:57` → `I:57`** in the two Thelemic edges.
4. **Re-scope the col. I claim** on the 44 `PATH_OF` edges to what the Key Scale actually supports, and source the connectivity separately.
5. **Introduce verification state** so an unverified locator is visible as unverified rather than indistinguishable from a checked one. Every current citation would enter as `unreviewed`.

Until steps 1–4 land, the app is displaying 106 confidently-worded false citations to a user whose stated purpose is understanding the system.
