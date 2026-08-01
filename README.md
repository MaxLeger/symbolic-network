# symbolic-network

[![CI](https://github.com/MaxLeger/symbolic-network/actions/workflows/ci.yml/badge.svg)](https://github.com/MaxLeger/symbolic-network/actions/workflows/ci.yml)

A typed data model over Crowley's *777* — a historical correspondence table of
32 positions mapped into many different columns — plus a reader application and
a workflow for testing structural claims about it.

The interesting part is not the subject matter, it is the discipline imposed on
it. Cross-domain analogy is easy to generate and nearly impossible to falsify,
so this repo makes hypotheses pay rent:

**The compression test.** A claim earns its place only if it regenerates corpus
it was not given. "Column X is n(n+1)/2" compresses ten entries to one rule and
reproduces the column exactly, so it passes. "Both systems maintain coherence
through relationships" regenerates nothing, so it fails. The test is executable
against the data in this repo.

**Pre-registration.** Predictions are declared before they are scored, and the
history records them failing. `P-1` was registered, tested blind at 3/7, and
declared falsified; `P-2` was registered from its wreckage. The first test
allowed to fail did fail, and the commit says so.

## Layout

| Path | What |
|---|---|
| `src/` | the graph, schema and CLI (TypeScript, zod) |
| `data/graph.json` | the corpus |
| `apps/SevenSevenSeven/` | a macOS reader (Swift, SPM) |
| `docs/` | mechanisms, predictions, film grammar |
| `tests/` | 75 tests across corpus, schema, graph and guide validation |
| `NORTH-STAR.md` | current state and what is deprioritised — read before building |

## Running it

```bash
npm install
npm test
npm run cli
```

The macOS app builds with `apps/SevenSevenSeven/make-app.sh`.

## Status

Personal research tooling, built for one user. `NORTH-STAR.md` is the only
document that describes what is true now rather than what was true when a given
file was written; the comprehension spec under `docs/superpowers/specs/` is
partly obsolete and should not be built from uncritically.
