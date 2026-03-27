# Graph Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a `GraphManager` class and CLI tool that reads/writes `data/graph.json` so the graph can be populated with esoteric correspondences from the terminal.

**Architecture:** `src/graph.ts` owns all data operations (load, save, addNode, addEdge, getNode, getNeighbors) against a validated JSON file. `src/cli.ts` is a thin arg-parser that calls GraphManager. All GraphManager logic is covered by `tests/graph.test.ts`; CLI is not unit-tested.

**Tech Stack:** Node.js 20+, TypeScript 5, Zod 3, Vitest 1, tsx (for running CLI without a build step)

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `data/graph.json` | Create | Live graph data (starts empty) |
| `package.json` | Modify | Add `tsx` dev dep + `"cli"` script |
| `src/graph.ts` | Create | `GraphManager` class — all data logic |
| `src/cli.ts` | Create | CLI entry point — arg parsing + output only |
| `tests/graph.test.ts` | Create | GraphManager unit tests (uses temp file) |

---

## Task 1: Bootstrap — empty graph file + tsx dependency

**Files:**
- Create: `data/graph.json`
- Modify: `package.json`

- [ ] **Step 1: Create `data/graph.json`**

```json
{
  "nodes": [],
  "edges": []
}
```

- [ ] **Step 2: Add `tsx` dev dependency and `cli` script to `package.json`**

Run: `npm install --save-dev tsx`

Then update `package.json` scripts section. Add the `"cli"` line:

```json
{
  "name": "symbolic-network",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "cli": "tsx src/cli.ts"
  },
  "dependencies": {
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/node": "^20.11.5",
    "tsx": "^4.7.0",
    "typescript": "^5.3.3",
    "vitest": "^1.2.0"
  }
}
```

- [ ] **Step 3: Run existing tests to confirm nothing is broken**

Run: `npm test`

Expected:
```
 ✓ tests/schema.test.ts (26 tests)
 Tests  26 passed (26)
```

- [ ] **Step 4: Commit**

```bash
git add data/graph.json package.json package-lock.json
git commit -m "chore: add empty graph.json and tsx for CLI execution"
```

---

## Task 2: TDD — GraphManager load/save

**Files:**
- Create: `tests/graph.test.ts`
- Create: `src/graph.ts`

- [ ] **Step 1: Create `tests/graph.test.ts` with load/save tests**

```typescript
// tests/graph.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { GraphManager } from '../src/graph.js';
import { NodeSchema, EdgeSchema } from '../src/schema.js';

// Shared test fixtures — parsed through Zod so defaults (e.g. bidirectional: false) are applied
const jupiter = NodeSchema.parse({
  id: 'jupiter-roman',
  label: 'Jupiter',
  category: 'Planet',
  tradition: 'Roman',
});

const tin = NodeSchema.parse({
  id: 'metal-tin',
  label: 'Tin',
  category: 'Metal',
  tradition: 'Hermetic',
});

const rulesEdge = EdgeSchema.parse({
  source: 'jupiter-roman',
  target: 'metal-tin',
  relationship_type: 'RULES',
  weight: 1.0,
});

const bidirectionalEdge = EdgeSchema.parse({
  source: 'jupiter-roman',
  target: 'metal-tin',
  relationship_type: 'CORRESPONDS_TO',
  weight: 1.0,
  bidirectional: true,
});

let tmpDir: string;
let filePath: string;

beforeEach(() => {
  tmpDir = mkdtempSync(join(tmpdir(), 'sym-net-test-'));
  filePath = join(tmpDir, 'graph.json');
});

afterEach(() => {
  rmSync(tmpDir, { recursive: true });
});

describe('load / save', () => {
  it('load on missing file creates empty graph without error', () => {
    const gm = new GraphManager(filePath);
    expect(() => gm.load()).not.toThrow();
  });

  it('save + fresh load round-trips an empty graph', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.save();

    const gm2 = new GraphManager(filePath);
    expect(() => gm2.load()).not.toThrow();
  });
});
```

- [ ] **Step 2: Run tests — confirm they fail**

Run: `npm test`

Expected: Fails with `Cannot find module '../src/graph.js'`

- [ ] **Step 3: Create `src/graph.ts` with load/save only**

```typescript
// src/graph.ts
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { GraphSchema } from './schema.js';
import type { Graph, Node, Edge } from './schema.js';

export class GraphManager {
  private filePath: string;
  private graph: Graph = { nodes: [], edges: [] };

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  load(): void {
    if (!existsSync(this.filePath)) {
      this.graph = { nodes: [], edges: [] };
      return;
    }
    const raw = JSON.parse(readFileSync(this.filePath, 'utf-8'));
    this.graph = GraphSchema.parse(raw);
  }

  save(): void {
    const validated = GraphSchema.parse(this.graph);
    writeFileSync(this.filePath, JSON.stringify(validated, null, 2), 'utf-8');
  }
}
```

- [ ] **Step 4: Run tests — confirm they pass**

Run: `npm test`

Expected:
```
 ✓ tests/graph.test.ts (2)
 ✓ tests/schema.test.ts (26)
 Tests  28 passed (28)
```

- [ ] **Step 5: Commit**

```bash
git add src/graph.ts tests/graph.test.ts
git commit -m "feat: add GraphManager with load/save and tests"
```

---

## Task 3: TDD — addNode + getNode

**Files:**
- Modify: `tests/graph.test.ts`
- Modify: `src/graph.ts`

- [ ] **Step 1: Add failing addNode/getNode tests**

Append to `tests/graph.test.ts` (after the `load / save` describe block):

```typescript
describe('addNode / getNode', () => {
  it('getNode returns undefined for unknown id', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    expect(gm.getNode('not-there')).toBeUndefined();
  });

  it('addNode + getNode round-trip', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    expect(gm.getNode('jupiter-roman')).toEqual(jupiter);
  });

  it('addNode + save + fresh load preserves node', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.save();

    const gm2 = new GraphManager(filePath);
    gm2.load();
    expect(gm2.getNode('jupiter-roman')).toEqual(jupiter);
  });

  it('addNode throws if id already exists', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    expect(() => gm.addNode(jupiter)).toThrow('Node "jupiter-roman" already exists');
  });
});
```

- [ ] **Step 2: Run tests — confirm new tests fail**

Run: `npm test`

Expected: 2 existing tests pass; 4 new tests fail with `gm.addNode is not a function`

- [ ] **Step 3: Add `getNode` and `addNode` to `src/graph.ts`**

Append inside the `GraphManager` class, after `save()`:

```typescript
  getNode(id: string): Node | undefined {
    return this.graph.nodes.find(n => n.id === id);
  }

  addNode(node: Node): void {
    if (this.getNode(node.id)) {
      throw new Error(`Node "${node.id}" already exists`);
    }
    this.graph.nodes.push(node);
  }
```

- [ ] **Step 4: Run tests — confirm all 32 pass**

Run: `npm test`

Expected:
```
 ✓ tests/graph.test.ts (6)
 ✓ tests/schema.test.ts (26)
 Tests  32 passed (32)
```

- [ ] **Step 5: Commit**

```bash
git add src/graph.ts tests/graph.test.ts
git commit -m "feat: add addNode and getNode with tests"
```

---

## Task 4: TDD — addEdge + getNeighbors

**Files:**
- Modify: `tests/graph.test.ts`
- Modify: `src/graph.ts`

- [ ] **Step 1: Add failing addEdge/getNeighbors tests**

Append to `tests/graph.test.ts`:

```typescript
describe('addEdge / getNeighbors', () => {
  it('addEdge + getNeighbors round-trip', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(rulesEdge);

    const neighbors = gm.getNeighbors('jupiter-roman');
    expect(neighbors).toHaveLength(1);
    expect(neighbors[0].node.id).toBe('metal-tin');
    expect(neighbors[0].edge.relationship_type).toBe('RULES');
  });

  it('addEdge throws if source node does not exist', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(tin); // only target exists
    expect(() => gm.addEdge(rulesEdge)).toThrow('Node "jupiter-roman" not found');
  });

  it('addEdge throws if target node does not exist', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter); // only source exists
    expect(() => gm.addEdge(rulesEdge)).toThrow('Node "metal-tin" not found');
  });

  it('non-bidirectional edge only appears for source', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(rulesEdge); // bidirectional: false

    expect(gm.getNeighbors('jupiter-roman')).toHaveLength(1);
    expect(gm.getNeighbors('metal-tin')).toHaveLength(0);
  });

  it('bidirectional edge appears for both endpoints', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(bidirectionalEdge); // bidirectional: true

    expect(gm.getNeighbors('jupiter-roman')).toHaveLength(1);
    expect(gm.getNeighbors('metal-tin')).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Run tests — confirm new tests fail**

Run: `npm test`

Expected: 6 existing tests pass; 5 new tests fail with `gm.addEdge is not a function`

- [ ] **Step 3: Add `addEdge` and `getNeighbors` to `src/graph.ts`**

Append inside the `GraphManager` class, after `addNode()`:

```typescript
  addEdge(edge: Edge): void {
    if (!this.getNode(edge.source)) {
      throw new Error(`Node "${edge.source}" not found`);
    }
    if (!this.getNode(edge.target)) {
      throw new Error(`Node "${edge.target}" not found`);
    }
    this.graph.edges.push(edge);
  }

  getNeighbors(id: string): { node: Node; edge: Edge }[] {
    const result: { node: Node; edge: Edge }[] = [];
    for (const edge of this.graph.edges) {
      if (edge.source === id) {
        const node = this.getNode(edge.target);
        if (node) result.push({ node, edge });
      } else if (edge.bidirectional && edge.target === id) {
        const node = this.getNode(edge.source);
        if (node) result.push({ node, edge });
      }
    }
    return result;
  }
```

- [ ] **Step 4: Run tests — confirm all 37 pass**

Run: `npm test`

Expected:
```
 ✓ tests/graph.test.ts (11)
 ✓ tests/schema.test.ts (26)
 Tests  37 passed (37)
```

- [ ] **Step 5: Commit**

```bash
git add src/graph.ts tests/graph.test.ts
git commit -m "feat: add addEdge and getNeighbors with bidirectional support"
```

---

## Task 5: CLI — add-node command

**Files:**
- Create: `src/cli.ts`

- [ ] **Step 1: Create `src/cli.ts` with add-node**

```typescript
// src/cli.ts
import { GraphManager } from './graph.js';
import { NodeSchema, EdgeSchema, CategoryEnum, TraditionEnum, RelationshipEnum } from './schema.js';

const GRAPH_PATH = 'data/graph.json';

// Parse --key value flags from an args array.
// Boolean flags (no following value, or followed by another --flag) are set to true.
function parseFlags(args: string[]): Record<string, string | boolean> {
  const result: Record<string, string | boolean> = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next === undefined || next.startsWith('--')) {
        result[key] = true;
      } else {
        result[key] = next;
        i++;
      }
    }
  }
  return result;
}

function die(msg: string): never {
  process.stderr.write(`Error: ${msg}\n`);
  process.exit(1);
}

const [, , command, ...rest] = process.argv;
const flags = parseFlags(rest);

const gm = new GraphManager(GRAPH_PATH);

try {
  gm.load();

  if (command === 'add-node') {
    const { id, label, category, tradition, description, archetype_id, metadata } = flags;

    if (!id || !label || !category || !tradition) {
      die('--id, --label, --category, --tradition are required');
    }

    if (!CategoryEnum.options.includes(category as never)) {
      die(`invalid value "${category}" for --category. Must be one of: ${CategoryEnum.options.join(', ')}`);
    }
    if (!TraditionEnum.options.includes(tradition as never)) {
      die(`invalid value "${tradition}" for --tradition. Must be one of: ${TraditionEnum.options.join(', ')}`);
    }

    const nodeData: Record<string, unknown> = { id, label, category, tradition };
    if (description && description !== true) nodeData.description = description;
    if (archetype_id && archetype_id !== true) nodeData.archetype_id = archetype_id;
    if (metadata && metadata !== true) {
      try {
        nodeData.metadata = JSON.parse(metadata as string);
      } catch {
        die('--metadata must be valid JSON (e.g. \'{"number":4}\')');
      }
    }

    const node = NodeSchema.parse(nodeData);
    gm.addNode(node);
    gm.save();
    process.stdout.write(`Added node: ${node.label} (${node.id})\n`);

  } else {
    die(`unknown command "${command}". Available: add-node, add-edge, view`);
  }

} catch (err) {
  if (err instanceof Error) {
    die(err.message);
  }
  die('unexpected error');
}
```

- [ ] **Step 2: Verify add-node works end-to-end**

Run:
```bash
npm run cli -- add-node --id "chesed-qabalah" --label "Chesed" --category Sephirah --tradition Qabalah --archetype_id "archetype-4-chesed" --metadata '{"number":4,"gematria":72}'
```

Expected output:
```
Added node: Chesed (chesed-qabalah)
```

Verify it was written:
```bash
cat data/graph.json
```

Expected: `graph.json` now contains one node with id `chesed-qabalah`.

- [ ] **Step 3: Verify error handling**

Run (missing required flags):
```bash
npm run cli -- add-node --id "test"
```
Expected: `Error: --id, --label, --category, --tradition are required`

Run (invalid category):
```bash
npm run cli -- add-node --id "x" --label "X" --category Crystal --tradition Norse
```
Expected: `Error: invalid value "Crystal" for --category. Must be one of: Sephirah, Path, Planet, ...`

- [ ] **Step 4: Run full test suite — confirm nothing broke**

Run: `npm test`

Expected: 37 passed

- [ ] **Step 5: Commit**

```bash
git add src/cli.ts
git commit -m "feat: add CLI add-node command"
```

---

## Task 6: CLI — add-edge command

**Files:**
- Modify: `src/cli.ts`

- [ ] **Step 1: Add the add-edge branch to `src/cli.ts`**

In `src/cli.ts`, replace the `else` block at the bottom:

```typescript
  } else if (command === 'add-edge') {
    const { source, target, type, weight, inverse, bidirectional, tradition, notes } = flags;

    if (!source || !target || !type || weight === undefined) {
      die('--source, --target, --type, --weight are required');
    }

    if (!RelationshipEnum.options.includes(type as never)) {
      die(`invalid value "${type}" for --type. Must be one of: ${RelationshipEnum.options.join(', ')}`);
    }

    const weightNum = parseFloat(weight as string);
    if (isNaN(weightNum) || weightNum < 0 || weightNum > 1) {
      die('--weight must be a number between 0 and 1');
    }

    if (tradition && tradition !== true && !TraditionEnum.options.includes(tradition as never)) {
      die(`invalid value "${tradition}" for --tradition. Must be one of: ${TraditionEnum.options.join(', ')}`);
    }

    const edgeData: Record<string, unknown> = {
      source,
      target,
      relationship_type: type,
      weight: weightNum,
    };
    if (inverse && inverse !== true) edgeData.inverse_label = inverse;
    if (bidirectional === true) edgeData.bidirectional = true;
    if (tradition && tradition !== true) edgeData.tradition = tradition;
    if (notes && notes !== true) edgeData.notes = notes;

    const edge = EdgeSchema.parse(edgeData);
    gm.addEdge(edge);
    gm.save();
    process.stdout.write(`Added edge: ${String(source)} --[${String(type)}]--> ${String(target)}\n`);

  } else {
    die(`unknown command "${command}". Available: add-node, add-edge, view`);
  }
```

- [ ] **Step 2: Verify add-edge works end-to-end**

First add the target node if not already present:
```bash
npm run cli -- add-node --id "metal-tin" --label "Tin" --category Metal --tradition Hermetic --archetype_id "archetype-4-chesed"
```

Then add the edge:
```bash
npm run cli -- add-edge --source "chesed-qabalah" --target "metal-tin" --type RULES --weight 1.0 --inverse "IS_RULED_BY" --tradition Hermetic --notes "Crowley, 777, col. XXXVIII"
```

Expected output:
```
Added edge: chesed-qabalah --[RULES]--> metal-tin
```

- [ ] **Step 3: Verify error handling**

Run (unknown source node):
```bash
npm run cli -- add-edge --source "does-not-exist" --target "metal-tin" --type RULES --weight 1.0
```
Expected: `Error: Node "does-not-exist" not found`

Run (weight out of range):
```bash
npm run cli -- add-edge --source "chesed-qabalah" --target "metal-tin" --type RULES --weight 2.0
```
Expected: `Error: --weight must be a number between 0 and 1`

- [ ] **Step 4: Run full test suite**

Run: `npm test`

Expected: 37 passed

- [ ] **Step 5: Commit**

```bash
git add src/cli.ts
git commit -m "feat: add CLI add-edge command"
```

---

## Task 7: CLI — view command

**Files:**
- Modify: `src/cli.ts`

- [ ] **Step 1: Add the view branch to `src/cli.ts`**

Replace the `else` block at the bottom with:

```typescript
  } else if (command === 'view') {
    const id = rest[0];
    if (!id || id.startsWith('--')) {
      die('view requires a node id: npm run cli -- view <id>');
    }

    const node = gm.getNode(id);
    if (!node) {
      die(`Node "${id}" not found`);
    }

    const neighbors = gm.getNeighbors(id);

    process.stdout.write(`┌─ ${node.label} (${node.id})\n`);
    process.stdout.write(`│  Category: ${node.category}  |  Tradition: ${node.tradition}\n`);
    if (node.description) process.stdout.write(`│  "${node.description}"\n`);
    if (node.archetype_id) process.stdout.write(`│  Archetype: ${node.archetype_id}\n`);

    if (neighbors.length === 0) {
      process.stdout.write('└─ (no connections)\n');
    } else {
      process.stdout.write('│\n');
      neighbors.forEach(({ node: neighbor, edge }, i) => {
        const isLast = i === neighbors.length - 1;
        const prefix = isLast ? '└─' : '├─';
        const weight = `[${edge.weight.toFixed(1)}]`;
        const trad = edge.tradition ? ` (${edge.tradition})` : '';
        const inv = edge.inverse_label ? ` ↔ ${edge.inverse_label}` : '';
        // Direction: outgoing if source === id, incoming if bidirectional target === id
        const direction = edge.source === id
          ? `${edge.relationship_type} → ${neighbor.label}`
          : `← ${edge.relationship_type} ${neighbor.label}`;
        process.stdout.write(`${prefix} ${direction} ${weight}${trad}${inv}\n`);
      });
    }

  } else {
    die(`unknown command "${command}". Available: add-node, add-edge, view`);
  }
```

- [ ] **Step 2: Verify view works end-to-end**

Run:
```bash
npm run cli -- view chesed-qabalah
```

Expected output (given chesed-qabalah and metal-tin nodes + RULES edge from Task 6):
```
┌─ Chesed (chesed-qabalah)
│  Category: Sephirah  |  Tradition: Qabalah
│  Archetype: archetype-4-chesed
│
└─ RULES → Tin [1.0] (Hermetic) ↔ IS_RULED_BY
```

- [ ] **Step 3: Verify error handling**

Run (unknown node):
```bash
npm run cli -- view does-not-exist
```
Expected: `Error: Node "does-not-exist" not found`

Run (missing id):
```bash
npm run cli -- view
```
Expected: `Error: view requires a node id: npm run cli -- view <id>`

- [ ] **Step 4: Run full test suite**

Run: `npm test`

Expected: 37 passed

- [ ] **Step 5: Commit**

```bash
git add src/cli.ts
git commit -m "feat: add CLI view command with neighbor tree output"
```
