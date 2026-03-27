# Symbolic Network Schema — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Zod-validated TypeScript schema for an occult/esoteric knowledge graph with Nodes, Edges, typed enums, and a sample data file.

**Architecture:** A single `src/schema.ts` exports Zod schemas and inferred TypeScript types for `Node`, `Edge`, and `Graph`. A `tests/schema.test.ts` file validates all schemas with Vitest. A `data/sample.json` file exercises the full schema with real esoteric data (Chesed archetype cluster).

**Tech Stack:** Node.js 20+, TypeScript 5, Zod 3, Vitest 1

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `package.json` | Create | Project metadata, deps, test/build scripts |
| `tsconfig.json` | Create | TypeScript config (ESNext, strict) |
| `src/schema.ts` | Create | All Zod schemas + TypeScript type exports |
| `tests/schema.test.ts` | Create | Full test coverage for all schemas |
| `data/sample.json` | Create | Seed data: Chesed archetype cluster (5 nodes, 4 edges) |

---

## Task 1: Scaffold the project

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "symbolic-network",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/node": "^20.11.5",
    "typescript": "^5.3.3",
    "vitest": "^1.2.0"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["src", "tests"]
}
```

- [ ] **Step 3: Install dependencies**

Run: `npm install`

Expected: `node_modules/` created, `package-lock.json` generated, no errors.

- [ ] **Step 4: Commit**

```bash
git add package.json tsconfig.json package-lock.json
git commit -m "chore: scaffold Node.js + TypeScript + Vitest project"
```

---

## Task 2: Bootstrap tests and verify test runner

**Files:**
- Create: `tests/schema.test.ts`

- [ ] **Step 1: Create a placeholder test to verify Vitest works**

```typescript
// tests/schema.test.ts
import { describe, it, expect } from 'vitest';

describe('bootstrap', () => {
  it('test runner is working', () => {
    expect(true).toBe(true);
  });
});
```

- [ ] **Step 2: Run the test**

Run: `npm test`

Expected output:
```
 ✓ tests/schema.test.ts (1)
   ✓ bootstrap > test runner is working

 Test Files  1 passed (1)
 Tests  1 passed (1)
```

- [ ] **Step 3: Commit**

```bash
git add tests/schema.test.ts
git commit -m "test: add bootstrap test to verify Vitest"
```

---

## Task 3: TDD — Enum schemas

**Files:**
- Modify: `tests/schema.test.ts`
- Create: `src/schema.ts`

- [ ] **Step 1: Replace bootstrap test with failing enum tests**

```typescript
// tests/schema.test.ts
import { describe, it, expect } from 'vitest';
import { CategoryEnum, TraditionEnum, RelationshipEnum } from '../src/schema.js';

describe('CategoryEnum', () => {
  it('accepts all valid categories', () => {
    const valid = [
      'Sephirah', 'Path', 'Planet', 'Element', 'Tarot',
      'Deity', 'Color', 'Metal', 'Incense', 'HebrewLetter', 'Number',
    ];
    valid.forEach(v => expect(CategoryEnum.parse(v)).toBe(v));
  });

  it('rejects unknown categories', () => {
    expect(() => CategoryEnum.parse('Crystal')).toThrow();
    expect(() => CategoryEnum.parse('sephirah')).toThrow(); // case-sensitive
  });
});

describe('TraditionEnum', () => {
  it('accepts all valid traditions', () => {
    const valid = [
      'Hermetic', 'Thelemic', 'Qabalah', 'Norse',
      'Roman', 'Greek', 'Egyptian', 'Universal',
    ];
    valid.forEach(v => expect(TraditionEnum.parse(v)).toBe(v));
  });

  it('rejects unknown traditions', () => {
    expect(() => TraditionEnum.parse('Sumerian')).toThrow();
    expect(() => TraditionEnum.parse('norse')).toThrow(); // case-sensitive
  });
});

describe('RelationshipEnum', () => {
  it('accepts all valid relationship types', () => {
    const valid = [
      'CORRESPONDS_TO', 'RULES', 'EXALTS_IN', 'VIBRATES_TO', 'SYMBOLIZES',
      'PATH_OF', 'IS_ASPECT_OF', 'OPPOSES', 'EMANATES_FROM', 'SHARES_ARCHETYPE_WITH',
    ];
    valid.forEach(v => expect(RelationshipEnum.parse(v)).toBe(v));
  });

  it('rejects lowercase relationship types', () => {
    expect(() => RelationshipEnum.parse('rules')).toThrow();
    expect(() => RelationshipEnum.parse('corresponds_to')).toThrow();
  });
});
```

- [ ] **Step 2: Run tests — confirm they fail**

Run: `npm test`

Expected: Tests fail with `Cannot find module '../src/schema.js'`

- [ ] **Step 3: Create `src/schema.ts` with enum schemas only**

```typescript
// src/schema.ts
import { z } from 'zod';

export const CategoryEnum = z.enum([
  'Sephirah',
  'Path',
  'Planet',
  'Element',
  'Tarot',
  'Deity',
  'Color',
  'Metal',
  'Incense',
  'HebrewLetter',
  'Number',
]);

export const TraditionEnum = z.enum([
  'Hermetic',
  'Thelemic',
  'Qabalah',
  'Norse',
  'Roman',
  'Greek',
  'Egyptian',
  'Universal',
]);

export const RelationshipEnum = z.enum([
  'CORRESPONDS_TO',
  'RULES',
  'EXALTS_IN',
  'VIBRATES_TO',
  'SYMBOLIZES',
  'PATH_OF',
  'IS_ASPECT_OF',
  'OPPOSES',
  'EMANATES_FROM',
  'SHARES_ARCHETYPE_WITH',
]);
```

- [ ] **Step 4: Run tests — confirm they pass**

Run: `npm test`

Expected:
```
 ✓ tests/schema.test.ts (6)
   ✓ CategoryEnum > accepts all valid categories
   ✓ CategoryEnum > rejects unknown categories
   ✓ TraditionEnum > accepts all valid traditions
   ✓ TraditionEnum > rejects unknown traditions
   ✓ RelationshipEnum > accepts all valid relationship types
   ✓ RelationshipEnum > rejects lowercase relationship types

 Test Files  1 passed (1)
 Tests  6 passed (6)
```

- [ ] **Step 5: Commit**

```bash
git add src/schema.ts tests/schema.test.ts
git commit -m "feat: add CategoryEnum, TraditionEnum, RelationshipEnum with tests"
```

---

## Task 4: TDD — NodeSchema

**Files:**
- Modify: `tests/schema.test.ts`
- Modify: `src/schema.ts`

- [ ] **Step 1: Add failing NodeSchema tests**

Append to `tests/schema.test.ts`:

```typescript
import { NodeSchema } from '../src/schema.js';

describe('NodeSchema', () => {
  it('parses a minimal valid node', () => {
    const node = NodeSchema.parse({
      id: 'jupiter-roman',
      label: 'Jupiter',
      category: 'Planet',
      tradition: 'Roman',
    });
    expect(node.id).toBe('jupiter-roman');
    expect(node.label).toBe('Jupiter');
    expect(node.description).toBeUndefined();
    expect(node.archetype_id).toBeUndefined();
    expect(node.metadata).toBeUndefined();
  });

  it('parses a full node with all optional fields', () => {
    const node = NodeSchema.parse({
      id: 'chesed-qabalah',
      label: 'Chesed',
      category: 'Sephirah',
      tradition: 'Qabalah',
      description: 'Fourth Sephirah — mercy and loving-kindness',
      archetype_id: 'archetype-4-chesed',
      metadata: { gematria: 72, color_hex: '#0000FF', number: 4 },
    });
    expect(node.archetype_id).toBe('archetype-4-chesed');
    expect(node.metadata?.gematria).toBe(72);
    expect(node.metadata?.color_hex).toBe('#0000FF');
  });

  it('rejects a node with an empty id', () => {
    expect(() => NodeSchema.parse({
      id: '', label: 'Jupiter', category: 'Planet', tradition: 'Roman',
    })).toThrow();
  });

  it('rejects a node missing required fields', () => {
    expect(() => NodeSchema.parse({ id: 'foo', label: 'Foo' })).toThrow();
  });

  it('rejects a node with an invalid category', () => {
    expect(() => NodeSchema.parse({
      id: 'foo', label: 'Foo', category: 'Crystal', tradition: 'Norse',
    })).toThrow();
  });

  it('rejects a node with an invalid tradition', () => {
    expect(() => NodeSchema.parse({
      id: 'foo', label: 'Foo', category: 'Deity', tradition: 'Sumerian',
    })).toThrow();
  });
});
```

- [ ] **Step 2: Run tests — confirm NodeSchema tests fail**

Run: `npm test`

Expected: 6 existing tests pass. 6 new NodeSchema tests fail with `NodeSchema is not exported`.

- [ ] **Step 3: Add NodeSchema to `src/schema.ts`**

Append to `src/schema.ts`:

```typescript
export const NodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  category: CategoryEnum,
  tradition: TraditionEnum,
  description: z.string().optional(),
  archetype_id: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export type Node = z.infer<typeof NodeSchema>;
```

- [ ] **Step 4: Run tests — confirm all 12 pass**

Run: `npm test`

Expected:
```
 ✓ tests/schema.test.ts (12)
 Test Files  1 passed (1)
 Tests  12 passed (12)
```

- [ ] **Step 5: Commit**

```bash
git add src/schema.ts tests/schema.test.ts
git commit -m "feat: add NodeSchema with archetype_id and open metadata bag"
```

---

## Task 5: TDD — EdgeSchema

**Files:**
- Modify: `tests/schema.test.ts`
- Modify: `src/schema.ts`

- [ ] **Step 1: Add failing EdgeSchema tests**

Append to `tests/schema.test.ts`:

```typescript
import { EdgeSchema } from '../src/schema.js';

describe('EdgeSchema', () => {
  it('parses a minimal valid edge', () => {
    const edge = EdgeSchema.parse({
      source: 'mars-roman',
      target: 'tower-tarot',
      relationship_type: 'RULES',
      weight: 1.0,
    });
    expect(edge.source).toBe('mars-roman');
    expect(edge.bidirectional).toBe(false); // default
    expect(edge.inverse_label).toBeUndefined();
    expect(edge.tradition).toBeUndefined();
    expect(edge.notes).toBeUndefined();
  });

  it('parses a full edge with all optional fields', () => {
    const edge = EdgeSchema.parse({
      source: 'thor-norse',
      target: 'jupiter-roman',
      relationship_type: 'SHARES_ARCHETYPE_WITH',
      weight: 0.9,
      inverse_label: 'SHARES_ARCHETYPE_WITH',
      bidirectional: true,
      tradition: 'Hermetic',
      notes: 'Both correspond to Chesed / Number 4',
    });
    expect(edge.bidirectional).toBe(true);
    expect(edge.inverse_label).toBe('SHARES_ARCHETYPE_WITH');
    expect(edge.weight).toBe(0.9);
  });

  it('rejects weight below 0', () => {
    expect(() => EdgeSchema.parse({
      source: 'a', target: 'b', relationship_type: 'RULES', weight: -0.1,
    })).toThrow();
  });

  it('rejects weight above 1', () => {
    expect(() => EdgeSchema.parse({
      source: 'a', target: 'b', relationship_type: 'RULES', weight: 1.5,
    })).toThrow();
  });

  it('rejects an edge with an invalid relationship_type', () => {
    expect(() => EdgeSchema.parse({
      source: 'a', target: 'b', relationship_type: 'IS_RULED_BY', weight: 1.0,
    })).toThrow();
  });

  it('rejects an edge with an invalid tradition', () => {
    expect(() => EdgeSchema.parse({
      source: 'a', target: 'b', relationship_type: 'RULES', weight: 1.0,
      tradition: 'Aztec',
    })).toThrow();
  });
});
```

- [ ] **Step 2: Run tests — confirm EdgeSchema tests fail**

Run: `npm test`

Expected: 12 existing tests pass. 6 new EdgeSchema tests fail with `EdgeSchema is not exported`.

- [ ] **Step 3: Add EdgeSchema to `src/schema.ts`**

Append to `src/schema.ts`:

```typescript
export const EdgeSchema = z.object({
  source: z.string().min(1),
  target: z.string().min(1),
  relationship_type: RelationshipEnum,
  weight: z.number().min(0).max(1),
  inverse_label: z.string().optional(),
  bidirectional: z.boolean().default(false),
  tradition: TraditionEnum.optional(),
  notes: z.string().optional(),
});

export type Edge = z.infer<typeof EdgeSchema>;
```

- [ ] **Step 4: Run tests — confirm all 18 pass**

Run: `npm test`

Expected:
```
 ✓ tests/schema.test.ts (18)
 Test Files  1 passed (1)
 Tests  18 passed (18)
```

- [ ] **Step 5: Commit**

```bash
git add src/schema.ts tests/schema.test.ts
git commit -m "feat: add EdgeSchema with weight, bidirectional, and inverse_label"
```

---

## Task 6: TDD — GraphSchema and final exports

**Files:**
- Modify: `tests/schema.test.ts`
- Modify: `src/schema.ts`

- [ ] **Step 1: Add failing GraphSchema tests**

Append to `tests/schema.test.ts`:

```typescript
import { GraphSchema } from '../src/schema.js';

describe('GraphSchema', () => {
  it('parses a valid graph', () => {
    const graph = GraphSchema.parse({
      nodes: [
        { id: 'jupiter-roman', label: 'Jupiter', category: 'Planet', tradition: 'Roman' },
        { id: 'metal-tin', label: 'Tin', category: 'Metal', tradition: 'Hermetic' },
      ],
      edges: [
        {
          source: 'jupiter-roman',
          target: 'metal-tin',
          relationship_type: 'RULES',
          weight: 1.0,
          inverse_label: 'IS_RULED_BY',
          tradition: 'Hermetic',
          notes: 'Crowley, 777, col. XXXVIII',
        },
      ],
    });
    expect(graph.nodes).toHaveLength(2);
    expect(graph.edges).toHaveLength(1);
    expect(graph.edges[0].bidirectional).toBe(false);
  });

  it('parses an empty graph', () => {
    const graph = GraphSchema.parse({ nodes: [], edges: [] });
    expect(graph.nodes).toHaveLength(0);
    expect(graph.edges).toHaveLength(0);
  });

  it('rejects a graph with an invalid node', () => {
    expect(() => GraphSchema.parse({
      nodes: [{ id: 'bad', label: 'Bad', category: 'Crystal', tradition: 'Roman' }],
      edges: [],
    })).toThrow();
  });

  it('rejects a graph with an invalid edge', () => {
    expect(() => GraphSchema.parse({
      nodes: [],
      edges: [{ source: 'a', target: 'b', relationship_type: 'RULES', weight: 5 }],
    })).toThrow();
  });
});
```

- [ ] **Step 2: Run tests — confirm GraphSchema tests fail**

Run: `npm test`

Expected: 18 existing tests pass. 4 new GraphSchema tests fail with `GraphSchema is not exported`.

- [ ] **Step 3: Add GraphSchema to `src/schema.ts`**

Append to `src/schema.ts`:

```typescript
export const GraphSchema = z.object({
  nodes: z.array(NodeSchema),
  edges: z.array(EdgeSchema),
});

export type Graph = z.infer<typeof GraphSchema>;
```

- [ ] **Step 4: Run tests — confirm all 22 pass**

Run: `npm test`

Expected:
```
 ✓ tests/schema.test.ts (22)
 Test Files  1 passed (1)
 Tests  22 passed (22)
```

- [ ] **Step 5: Commit**

```bash
git add src/schema.ts tests/schema.test.ts
git commit -m "feat: add GraphSchema and complete type exports"
```

---

## Task 7: Add sample data file

**Files:**
- Create: `data/sample.json`

The sample file uses the **Chesed archetype cluster** — five symbols from different traditions that all share the same archetypal space (the number 4 / Chesed / Jupiter principle). This exercises `archetype_id`, `SHARES_ARCHETYPE_WITH`, `RULES`, `CORRESPONDS_TO`, `bidirectional`, `inverse_label`, `notes`, and `metadata`.

- [ ] **Step 1: Create `data/sample.json`**

```json
{
  "nodes": [
    {
      "id": "chesed-qabalah",
      "label": "Chesed",
      "category": "Sephirah",
      "tradition": "Qabalah",
      "description": "Fourth Sephirah — mercy, loving-kindness, abundance",
      "archetype_id": "archetype-4-chesed",
      "metadata": { "number": 4, "gematria": 72 }
    },
    {
      "id": "jupiter-roman",
      "label": "Jupiter",
      "category": "Planet",
      "tradition": "Roman",
      "description": "King of the gods, planet of expansion and abundance",
      "archetype_id": "archetype-4-chesed",
      "metadata": { "day": "Thursday" }
    },
    {
      "id": "thor-norse",
      "label": "Thor",
      "category": "Deity",
      "tradition": "Norse",
      "description": "God of thunder, strength, and protection",
      "archetype_id": "archetype-4-chesed"
    },
    {
      "id": "metal-tin",
      "label": "Tin",
      "category": "Metal",
      "tradition": "Hermetic",
      "description": "Metal attributed to Jupiter and Chesed",
      "archetype_id": "archetype-4-chesed"
    },
    {
      "id": "wheel-of-fortune-tarot",
      "label": "Wheel of Fortune",
      "category": "Tarot",
      "tradition": "Hermetic",
      "description": "Trump X, attributed to Jupiter",
      "archetype_id": "archetype-4-chesed"
    }
  ],
  "edges": [
    {
      "source": "jupiter-roman",
      "target": "metal-tin",
      "relationship_type": "RULES",
      "weight": 1.0,
      "inverse_label": "IS_RULED_BY",
      "tradition": "Hermetic",
      "notes": "Crowley, 777, col. XXXVIII"
    },
    {
      "source": "jupiter-roman",
      "target": "wheel-of-fortune-tarot",
      "relationship_type": "CORRESPONDS_TO",
      "weight": 1.0,
      "bidirectional": true,
      "tradition": "Hermetic",
      "notes": "Crowley, 777, col. V"
    },
    {
      "source": "thor-norse",
      "target": "jupiter-roman",
      "relationship_type": "SHARES_ARCHETYPE_WITH",
      "weight": 0.9,
      "bidirectional": true,
      "notes": "Both thunder/sky deities attributed to the number 4 / Chesed archetype"
    },
    {
      "source": "chesed-qabalah",
      "target": "jupiter-roman",
      "relationship_type": "CORRESPONDS_TO",
      "weight": 1.0,
      "bidirectional": true,
      "tradition": "Hermetic",
      "notes": "Crowley, 777, col. I–II"
    }
  ]
}
```

- [ ] **Step 2: Validate sample.json parses against GraphSchema**

Add a final test to `tests/schema.test.ts`:

```typescript
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('sample.json', () => {
  it('validates against GraphSchema', () => {
    const raw = JSON.parse(
      readFileSync(resolve(process.cwd(), 'data/sample.json'), 'utf-8')
    );
    const graph = GraphSchema.parse(raw);
    expect(graph.nodes).toHaveLength(5);
    expect(graph.edges).toHaveLength(4);
    // All nodes share the Chesed archetype
    const archetypes = graph.nodes.map(n => n.archetype_id);
    expect(archetypes.every(a => a === 'archetype-4-chesed')).toBe(true);
  });
});
```

- [ ] **Step 3: Run all tests — confirm all 23 pass**

Run: `npm test`

Expected:
```
 ✓ tests/schema.test.ts (23)
 Test Files  1 passed (1)
 Tests  23 passed (23)
```

- [ ] **Step 4: Commit**

```bash
git add data/sample.json tests/schema.test.ts
git commit -m "feat: add Chesed archetype cluster sample data with validation test"
```
