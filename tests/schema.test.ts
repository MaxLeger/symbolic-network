// tests/schema.test.ts
import { describe, it, expect } from 'vitest';
import { CategoryEnum, TraditionEnum, RelationshipEnum, NodeSchema } from '../src/schema.js';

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
    expect(node.archetypeId).toBeUndefined();
    expect(node.metadata).toBeUndefined();
  });

  it('parses a full node with all optional fields', () => {
    const node = NodeSchema.parse({
      id: 'chesed-qabalah',
      label: 'Chesed',
      category: 'Sephirah',
      tradition: 'Qabalah',
      description: 'Fourth Sephirah — mercy and loving-kindness',
      archetypeId: 'archetype-4-chesed',
      metadata: { gematria: 72, color_hex: '#0000FF', number: 4 },
    });
    expect(node.archetypeId).toBe('archetype-4-chesed');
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
      archetypeId: '',
    })).toThrow();
  });
});
