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
    gm2.load();
    expect(gm2.getGraph()).toEqual({ nodes: [], edges: [] });
  });
});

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
