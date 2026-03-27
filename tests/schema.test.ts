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
