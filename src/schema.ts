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

export type Category = z.infer<typeof CategoryEnum>;
export type Tradition = z.infer<typeof TraditionEnum>;
export type Relationship = z.infer<typeof RelationshipEnum>;

export const NodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  category: CategoryEnum,
  tradition: TraditionEnum,
  description: z.string().optional(),
  archetypeId: z.string().min(1).optional(),
  metadata: z.record(z.any()).optional(),
});

export type Node = z.infer<typeof NodeSchema>;
