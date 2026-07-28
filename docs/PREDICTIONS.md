# Pre-registered predictions

The equivariance result in `MECHANISMS.md` Part 5 is post-hoc: the pattern was noticed, then its
rarity computed. That inflates significance and cannot be repaired after the fact.

This file exists so it doesn't happen again.

**Git is the authority.** A prediction is registered when it is *committed* with status `PENDING`.
The test is run in a **later** commit. The ordering is verifiable by anyone with `git log`, which
is the whole point — the discipline does not depend on trusting the person who wrote it.

**Rules.**
1. State the predicted values explicitly. Not "the rule should hold" — the actual cells.
2. State the provenance: which columns the rule's content came from. If the target appears in its
   own provenance, it is not a prediction, it is a description.
3. State what would falsify it.
4. **Declare contamination.** Any cell whose answer is already known must be named. Contaminated
   cells are reported separately and never counted toward a score.
5. A registered prediction is never edited after its result is recorded. Wrong ones stay.

---

## P-1 — *interpretatio romana* generates col. XXXV from col. XXXIV

**Status: FALSIFIED — 3/7 blind, threshold was 5/7.**
**Registered:** 2026-07-28 at `53b5474`, before reading col. XXXV. **Scored:** same day, after.

**Hypothesis.** The Roman gods column is not independent data. It is the Greek column pushed
through the standard Greek→Roman deity equivalence — an equivalence that comes from classical
religion, not from *777*. If so, col. XXXV costs nothing: it is col. XXXIV plus a dictionary.

**Provenance:** col. XXXIV, plus the classical equivalence. **Target:** col. XXXV. Disjoint.

**Predicted cells:**

| row | col. XXXIV (given) | predicted col. XXXV |
|---|---|---|
| 1 | Zeus | Jupiter |
| 2 | Athena | Minerva |
| 3 | Cybele | Magna Mater |
| 4 | Poseidon | Neptune |
| 5 | Ares | Mars |
| 6 | Iacchus | Bacchus |
| 7 | Aphrodite | Venus |
| 8 | Hermes | Mercury |
| 9 | Zeus | Jupiter |
| 10 | Persephone | Proserpina |

**Contaminated cells — excluded from the score.** An earlier computation in this session printed
the non-injective values of col. XXXV, so I already know Jupiter sits at rows 1 and 4, and that
Zeus sits at rows 1 and 9 in col. XXXIV. Therefore:

- **row 1** — answer already known (Jupiter). Excluded.
- **row 4** — already known to be Jupiter, so my prediction of Neptune is already known to fail. Excluded.
- **row 9** — already known not to be Jupiter. Excluded.

**Blind rows: 2, 3, 5, 6, 7, 8, 10 — seven cells.**

**Falsification.** If fewer than 5 of the 7 blind cells match, the equivalence does not generate
the column and P-1 is false: col. XXXV carries independent editorial content and must be paid for
in full.

**What a pass would mean.** Col. XXXV stops being 10 facts and becomes 0 — a free consequence of
col. XXXIV. That is a genuine compression, and the first mechanism in this project to reduce the
corpus rather than describe it.

**What a pass would NOT mean.** Nothing about traditions sharing deep structure. Greek and Roman
religion are historically continuous; Romans *deliberately* identified their gods with Greek ones.
A pass would show Crowley applied a known dictionary, which is a fact about Crowley's method, not
about reality. Recorded here in advance so the result cannot be inflated later.

### Result

| row | predicted | actual | |
|---|---|---|---|
| 2 | Minerva | **Janus** | miss |
| 3 | Magna Mater | **Juno** | miss |
| 5 | Mars | Mars | hit |
| 6 | Bacchus | **Apollo** | miss |
| 7 | Venus | Venus | hit |
| 8 | Mercury | Mercury | hit |
| 10 | Proserpina | **Ceres** | miss |

**3 / 7. P-1 is false.** Col. XXXV is not col. XXXIV plus a dictionary. It carries independent
content and must be paid for in full.

The three hits are Mars, Venus and Mercury — and those are exactly the rows whose *planet* shares
the god's name. The equivalence didn't produce them; the coincidence of naming did. P-1 scored
points for the wrong reason, which is why the threshold was set above chance rather than at it.

---

## P-2 — col. XXXV tracks the row's own attribution, not the Greek column

**Status: PENDING — untestable until rows 11–32 are seeded.**
**Registered:** 2026-07-28, immediately after P-1 was scored.

**Contamination: total, for rows 1–10.** This hypothesis was generated *by inspecting P-1's
misses*. It cannot be tested on any row now in the corpus, and no score over rows 1–10 counts.
It is registered now precisely so that it cannot later be presented as a prediction when it is an
observation.

**The observation that generated it.** Across rows 1–10, col. XXXV appears to follow the row's
planetary or elemental attribution rather than the Greek god:

| row | attribution | Roman god | |
|---|---|---|---|
| 4 | Jupiter | Jupiter | planet, exact |
| 5 | Mars | Mars | planet, exact |
| 6 | Sun | Apollo | the Roman solar deity |
| 7 | Venus | Venus | planet, exact |
| 8 | Mercury | Mercury | planet, exact |
| 9 | Moon | Diana | the Roman lunar deity |
| 10 | Earth (element) | Ceres | the Roman earth deity |
| 3 | Saturn | **Juno** | **breaks** — Saturn expected |

7 of 10 fit; row 3 breaks outright; rows 1 and 2 have no planetary attribution to track.

**The prediction.** When col. XXXIV and col. XXXV are seeded for rows 11–32 — the paths, where
the attribution is a letter's element, planet or zodiac sign — the Roman god will track **that
attribution** more often than it tracks the Greek equivalent of the same row.

**Falsification.** If, over the 22 path rows, the Greek-equivalence rule matches at least as often
as the attribution rule, P-2 is false.

**Why this is a clean test.** Those rows do not exist in the corpus yet. Nobody, including me,
knows the answer. The data will be read from the source when the rows are seeded, and the two
rules will be scored against each other in the same run.

---

## P-0 — retroactive note on the equivariance result

Not a prediction. Logged so the register is honest about what preceded it.

The claim that col. XI is σ-equivariant (P ≈ 0.0019, ~1 in 525) was computed **after** the pattern
was observed. Under the rules above it would not qualify as registered. It stands in
`MECHANISMS.md` as suggestive and is not counted as a confirmed result.
