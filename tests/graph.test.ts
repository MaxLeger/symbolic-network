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

  it('addEdge throws on a duplicate source/target/relationship triple', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(rulesEdge);

    expect(() => gm.addEdge(rulesEdge)).toThrow(
      'Edge "jupiter-roman --[RULES]--> metal-tin" already exists'
    );
    expect(gm.getGraph().edges).toHaveLength(1);
  });

  it('addEdge allows a second relationship type between the same pair', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(rulesEdge);

    expect(() => gm.addEdge(bidirectionalEdge)).not.toThrow();
    expect(gm.getGraph().edges).toHaveLength(2);
  });

  it('updateEdgeNotes rewrites the citation on a matching edge', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(EdgeSchema.parse({ ...rulesEdge, notes: 'Crowley, 777, col. XXXVIII' }));

    gm.updateEdgeNotes('jupiter-roman', 'metal-tin', 'RULES', 'Crowley, 777, col. LXXXI');

    const [edge] = gm.getGraph().edges;
    expect(edge.notes).toBe('Crowley, 777, col. LXXXI');
    expect(edge.weight).toBe(1.0); // nothing else disturbed
  });

  it('updateEdgeNotes throws when no edge matches the triple', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(rulesEdge);

    expect(() =>
      gm.updateEdgeNotes('jupiter-roman', 'metal-tin', 'CORRESPONDS_TO', 'x')
    ).toThrow('No edge "jupiter-roman --[CORRESPONDS_TO]--> metal-tin"');
  });

  it('addCitation appends a second attestation to an existing edge', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(EdgeSchema.parse({ ...rulesEdge, notes: 'col. XVI, row 1' }));

    gm.addCitation('jupiter-roman', 'metal-tin', 'RULES', 'col. XVII, row 1');

    expect(gm.getGraph().edges[0].notes).toBe('col. XVI, row 1; also col. XVII, row 1');
    expect(gm.getGraph().edges).toHaveLength(1);
  });

  it('addCitation is idempotent so reseeding cannot pile up duplicates', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(EdgeSchema.parse({ ...rulesEdge, notes: 'col. XVI, row 1' }));

    gm.addCitation('jupiter-roman', 'metal-tin', 'RULES', 'col. XVII, row 1');
    gm.addCitation('jupiter-roman', 'metal-tin', 'RULES', 'col. XVII, row 1');

    expect(gm.getGraph().edges[0].notes).toBe('col. XVI, row 1; also col. XVII, row 1');
  });

  it('addCitation throws when the edge does not exist', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);

    expect(() => gm.addCitation('jupiter-roman', 'metal-tin', 'RULES', 'x')).toThrow('to cite');
  });

  it('archetypesOf returns every anchor a multi-slot node reaches', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    const anchorA = NodeSchema.parse({
      id: 'a-seph', label: 'A', category: 'Sephirah', tradition: 'Qabalah', archetype_id: 'arch-a',
    });
    const anchorB = NodeSchema.parse({
      id: 'b-seph', label: 'B', category: 'Sephirah', tradition: 'Qabalah', archetype_id: 'arch-b',
    });
    const god = NodeSchema.parse({ id: 'god', label: 'God', category: 'Deity', tradition: 'Roman' });
    gm.addNode(anchorA);
    gm.addNode(anchorB);
    gm.addNode(god);
    gm.addEdge(EdgeSchema.parse({ source: 'a-seph', target: 'god', relationship_type: 'CORRESPONDS_TO', weight: 1 }));
    gm.addEdge(EdgeSchema.parse({ source: 'b-seph', target: 'god', relationship_type: 'CORRESPONDS_TO', weight: 1 }));

    expect(gm.archetypesOf('god').sort()).toEqual(['arch-a', 'arch-b']);
  });

  it('archetypesOf reaches an anchor through an intermediary', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(NodeSchema.parse({
      id: 'seph', label: 'S', category: 'Sephirah', tradition: 'Qabalah', archetype_id: 'arch-s',
    }));
    gm.addNode(NodeSchema.parse({ id: 'planet', label: 'P', category: 'Planet', tradition: 'Hermetic' }));
    gm.addNode(NodeSchema.parse({ id: 'metal', label: 'M', category: 'Metal', tradition: 'Hermetic' }));
    gm.addEdge(EdgeSchema.parse({ source: 'seph', target: 'planet', relationship_type: 'CORRESPONDS_TO', weight: 1 }));
    gm.addEdge(EdgeSchema.parse({ source: 'planet', target: 'metal', relationship_type: 'RULES', weight: 1 }));

    expect(gm.archetypesOf('metal')).toEqual(['arch-s']);
  });

  it('archetypesOf returns an anchor its own archetype', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(NodeSchema.parse({
      id: 'seph', label: 'S', category: 'Sephirah', tradition: 'Qabalah', archetype_id: 'arch-s',
    }));
    expect(gm.archetypesOf('seph')).toEqual(['arch-s']);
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

  it('non-bidirectional edge appears for both endpoints', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(rulesEdge); // bidirectional: false

    expect(gm.getNeighbors('jupiter-roman')).toHaveLength(1);
    expect(gm.getNeighbors('metal-tin')).toHaveLength(1);
  });

  it('inbound neighbor reports the edge with its original direction intact', () => {
    const gm = new GraphManager(filePath);
    gm.load();
    gm.addNode(jupiter);
    gm.addNode(tin);
    gm.addEdge(rulesEdge);

    const [inbound] = gm.getNeighbors('metal-tin');
    expect(inbound.node.id).toBe('jupiter-roman');
    expect(inbound.edge.source).toBe('jupiter-roman');
    expect(inbound.edge.target).toBe('metal-tin');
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
