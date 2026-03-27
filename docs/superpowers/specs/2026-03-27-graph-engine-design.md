# Graph Engine — Phase 3 Design

**Date:** 2026-03-27
**Status:** Approved
**Scope:** `src/graph.ts` (GraphManager), `src/cli.ts` (CLI entry point), `tests/graph.test.ts`

---

## Overview

Phase 3 adds a data management engine on top of the Phase 2 schema. The goal is to populate the graph with 20–50 core correspondences (the 10 Sephiroth, the 22 Paths, and their associated planets, elements, Tarot trumps, metals, etc.) so that Phase 4 search and pathfinding has meaningful data to work with.

Data lives in a single `data/graph.json` file. A `GraphManager` class owns all read/write operations. A thin CLI entry point (`src/cli.ts`) wraps GraphManager for terminal use.

---

## Architecture

```
symbolic-network/
├── src/
│   ├── schema.ts        — existing (unchanged)
│   ├── graph.ts         — NEW: GraphManager class
│   └── cli.ts           — NEW: CLI entry point
├── data/
│   ├── sample.json      — existing read-only reference
│   └── graph.json       — NEW: live data file (starts as empty graph)
├── tests/
│   ├── schema.test.ts   — existing
│   └── graph.test.ts    — NEW: GraphManager unit tests
└── package.json         — updated: add "cli" script
```

**Data flow:** CLI parses args → calls GraphManager → GraphManager loads `graph.json`, runs operation, saves back to `graph.json` → CLI prints result to stdout (errors to stderr).

`graph.json` is validated against `GraphSchema` on every load and save. The file is always structurally sound — corrupt or hand-edited data surfaces immediately with a clear Zod error.

---

## GraphManager API

`src/graph.ts` exports a single `GraphManager` class.

```typescript
class GraphManager {
  constructor(filePath: string)

  // Persistence
  load(): void    // reads + validates file; creates empty graph if file is missing
  save(): void    // validates + writes file

  // Read
  getNode(id: string): Node | undefined
  getNeighbors(id: string): { node: Node; edge: Edge }[]

  // Write
  addNode(node: Node): void   // throws if id already exists
  addEdge(edge: Edge): void   // throws if source or target node does not exist
}
```

**Key decisions:**

- `addEdge` enforces referential integrity: both `source` and `target` must exist as node IDs before the edge is written. This is the constraint that `GraphSchema` alone cannot express.
- `getNeighbors` respects `bidirectional: true` — bidirectional edges appear in the neighbor list of both endpoints.
- `load()` / `save()` run `GraphSchema.parse()` so type safety is guaranteed end-to-end, not just at the CLI boundary.

---

## CLI Commands

Invoked via `npm run cli -- <command> [args]`. Reads from and writes to `data/graph.json` by default.

### `add-node`

```
npm run cli -- add-node \
  --id <id> \
  --label <label> \
  --category <category> \
  --tradition <tradition> \
  [--description <text>] \
  [--archetype_id <id>] \
  [--metadata <json>]
```

Example:
```bash
npm run cli -- add-node \
  --id "chesed-qabalah" \
  --label "Chesed" \
  --category Sephirah \
  --tradition Qabalah \
  --archetype_id "archetype-4-chesed" \
  --metadata '{"number":4,"gematria":72}'
```

### `add-edge`

```
npm run cli -- add-edge \
  --source <id> \
  --target <id> \
  --type <relationship_type> \
  --weight <0-1> \
  [--inverse <label>] \
  [--bidirectional] \
  [--tradition <tradition>] \
  [--notes <text>]
```

Example:
```bash
npm run cli -- add-edge \
  --source "jupiter-roman" \
  --target "metal-tin" \
  --type RULES \
  --weight 1.0 \
  --inverse "IS_RULED_BY"
```

### `view <id>`

Prints node details and all edges with neighbor labels.

Example output:
```
┌─ Chesed (chesed-qabalah)
│  Category: Sephirah  |  Tradition: Qabalah
│  "Fourth Sephirah — mercy, loving-kindness, abundance"
│
├─ CORRESPONDS_TO → Jupiter [1.0] (Hermetic)
├─ CORRESPONDS_TO → Wheel of Fortune [1.0] (Hermetic)
└─ RULES → Tin [1.0] ↔ IS_RULED_BY
```

---

## Error Handling

All errors print to stderr with a clear, user-readable message. The process exits with code 1 on error.

| Scenario | Error message |
|---|---|
| Invalid enum value | `Error: invalid value "X" for --category. Must be one of: Sephirah, Path, Planet, ...` |
| Duplicate node ID | `Error: Node "chesed-qabalah" already exists` |
| Edge with unknown source/target | `Error: Node "foo" not found` |
| Missing required flags | `Error: --id, --label, --category, --tradition are required` |
| Corrupt graph.json | Zod validation error with full path context |

---

## Testing

`tests/graph.test.ts` tests GraphManager against a temporary file path (not `data/graph.json`), so tests never pollute live data.

| Test | What it verifies |
|---|---|
| `addNode` + `getNode` | round-trip: node survives save/load cycle |
| `addNode` duplicate | throws with clear message |
| `addEdge` + `getNeighbors` | round-trip: edge appears in neighbor list |
| `addEdge` missing source | throws with clear message |
| `addEdge` missing target | throws with clear message |
| `getNeighbors` bidirectional | edge appears in neighbor list of both endpoints |
| `save` + fresh `load` | persistence round-trip: new GraphManager reads prior state |
| `load` missing file | creates and returns empty graph without error |

CLI commands (`src/cli.ts`) are not unit-tested — they are thin argument parsers with no logic. GraphManager tests cover all meaningful behavior.

---

## Out of Scope (Phase 4)

- Search / filtering by category or tradition
- Shortest-path / pathfinding between two nodes
- Bulk import from JSON or CSV
- Interactive REPL or TUI
