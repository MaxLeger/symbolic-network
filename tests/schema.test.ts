// tests/schema.test.ts
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CategoryEnum, TraditionEnum, RelationshipEnum, NodeSchema, EdgeSchema, GraphSchema } from '../src/schema.js';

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

  it('rejects a node with an empty archetypeId', () => {
    expect(() => NodeSchema.parse({
      id: 'foo', label: 'Foo', category: 'Planet', tradition: 'Roman',
      archetype_id: '',
    })).toThrow();
  });
});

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
      inverse_label: 'IS_SHARING_ARCHETYPE_WITH',
      bidirectional: true,
      tradition: 'Hermetic',
      notes: 'Both correspond to Chesed / Number 4',
    });
    expect(edge.bidirectional).toBe(true);
    expect(edge.inverse_label).toBe('IS_SHARING_ARCHETYPE_WITH');
    expect(edge.weight).toBe(0.9);
    expect(edge.tradition).toBe('Hermetic');
    expect(edge.notes).toBe('Both correspond to Chesed / Number 4');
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

  it('rejects an edge with an empty source', () => {
    expect(() => EdgeSchema.parse({
      source: '', target: 'b', relationship_type: 'RULES', weight: 1.0,
    })).toThrow();
  });

  it('rejects an edge with an empty target', () => {
    expect(() => EdgeSchema.parse({
      source: 'a', target: '', relationship_type: 'RULES', weight: 1.0,
    })).toThrow();
  });
});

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

describe('sample.json', () => {
  it('validates against GraphSchema', () => {
    const raw = JSON.parse(
      readFileSync(resolve(fileURLToPath(new URL('.', import.meta.url)), '../data/sample.json'), 'utf-8')
    );
    const graph = GraphSchema.parse(raw);
    expect(graph.nodes).toHaveLength(5);
    expect(graph.edges).toHaveLength(4);
    // All nodes share the Chesed archetype
    const archetypes = graph.nodes.map(n => n.archetype_id);
    expect(archetypes.every(a => a === 'archetype-4-chesed')).toBe(true);
    // At least one bidirectional edge exists
    const hasBidirectional = graph.edges.some(e => e.bidirectional === true);
    expect(hasBidirectional).toBe(true);
    // The RULES edge has an inverse_label
    const rulesEdge = graph.edges.find(e => e.relationship_type === 'RULES');
    expect(rulesEdge?.inverse_label).toBe('IS_RULED_BY');
    expect(rulesEdge?.weight).toBe(1.0);
  });
});
