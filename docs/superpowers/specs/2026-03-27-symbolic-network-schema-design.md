# Symbolic Network — Schema Design

**Date:** 2026-03-27
**Status:** Approved
**Scope:** `schema.ts` — Zod schemas and TypeScript types for a local occult/esoteric knowledge graph

---

## Overview

A local Node.js + TypeScript project that models occult and esoteric correspondences as a knowledge graph. The primary reference system is Aleister Crowley's *777*, but the schema is tradition-agnostic so nodes from any system (Norse, Roman, Greek, Egyptian, Thelemic, Hermetic, Qabalah) can coexist and cross-reference.

The key insight driving the design: symbols from different traditions often occupy the same archetypal "node space" (e.g., Thor, Jupiter, and the Sephirah Chesed all correspond to the archetype of the number 4). The schema encodes this explicitly rather than leaving it as an implicit inference.

---

## Project Structure

```
symbolic-network/
├── src/
│   └── schema.ts        — Zod schemas + inferred TypeScript types
├── data/
│   └── sample.json      — seed nodes/edges to validate against the schema
├── docs/
│   └── superpowers/specs/
│       └── 2026-03-27-symbolic-network-schema-design.md
├── package.json
└── tsconfig.json
```

---

## Node Schema

Each node represents a symbolic entity — a planet, deity, Tarot card, color, etc.

### Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | yes | Unique slug, e.g. `"jupiter-roman"`, `"chesed-qabalah"`, `"thor-norse"` |
| `label` | `string` | yes | Human-readable name, e.g. `"Jupiter"`, `"Chesed"`, `"Thor"` |
| `category` | `CategoryEnum` | yes | The symbolic type of this node (see enum below) |
| `tradition` | `TraditionEnum` | yes | The tradition this node belongs to (see enum below) |
| `description` | `string` | no | Free-text description or annotation |
| `archetype_id` | `string` | no | Links nodes that share the same symbolic space, e.g. `"archetype-4-chesed"`. Thor, Jupiter, and Chesed all carry this same value. |
| `metadata` | `Record<string, any>` | no | Open bag for extra data: Gematria values, hex color codes, image URLs, etc. |

### Category Enum

```
Sephirah | Path | Planet | Element | Tarot | Deity |
Color | Metal | Incense | HebrewLetter | Number
```

### Tradition Enum

```
Hermetic | Thelemic | Qabalah | Norse | Roman | Greek | Egyptian | Universal
```

`Universal` is used for nodes that belong to no single tradition (e.g., a pure number or a cross-system concept).

---

## Edge Schema

Each edge represents a directional correspondence between two nodes.

### Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `source` | `string` | yes | Node `id` of the origin |
| `target` | `string` | yes | Node `id` of the destination |
| `relationship_type` | `RelationshipEnum` | yes | The nature of the correspondence (see enum below) |
| `weight` | `number` (0.0–1.0) | yes | Correspondence strength: `1.0` = canonical (e.g. direct from *777*), `0.5` = traditional but contested, `0.2` = speculative/cross-tradition inference |
| `inverse_label` | `string` | no | Human-readable inverse of the relationship, e.g. if `relationship_type` is `RULES`, `inverse_label` is `"IS_RULED_BY"` |
| `bidirectional` | `boolean` | no (default `false`) | `true` for inherently symmetric relationships, e.g. `CORRESPONDS_TO` between Thor and Jupiter |
| `tradition` | `TraditionEnum` | no | Which tradition asserts this correspondence (independent of node traditions) |
| `notes` | `string` | no | Source citation or reasoning, e.g. `"Crowley, 777, col. XII"` |

### Relationship Enum

```
CORRESPONDS_TO | RULES | EXALTS_IN | VIBRATES_TO | SYMBOLIZES |
PATH_OF | IS_ASPECT_OF | OPPOSES | EMANATES_FROM | SHARES_ARCHETYPE_WITH
```

---

## Graph Schema

The top-level container is simply:

```
Graph {
  nodes: Node[]
  edges: Edge[]
}
```

---

## Cross-Pollination Pattern

The "node space" / cross-tradition correspondence is handled by two complementary mechanisms:

1. **`archetype_id` on nodes** — a shared string key that groups nodes across traditions into the same archetypal space. Query: *"give me all nodes where `archetype_id === 'archetype-4-chesed'`"* returns Thor, Jupiter, Chesed, Tin (the metal), and the color blue.

2. **`SHARES_ARCHETYPE_WITH` edges** — explicit directional edges between cross-tradition equivalents, with `bidirectional: true` and a `weight` reflecting how strong the equivalence is considered.

Using both together means the graph is navigable structurally (via `archetypeId` filtering) and topologically (via edge traversal).

---

## Exports from `schema.ts`

- `CategoryEnum` — Zod enum
- `TraditionEnum` — Zod enum
- `RelationshipEnum` — Zod enum
- `NodeSchema` — Zod schema
- `EdgeSchema` — Zod schema
- `GraphSchema` — Zod schema
- `Node`, `Edge`, `Graph` — inferred TypeScript types via `z.infer<>`
