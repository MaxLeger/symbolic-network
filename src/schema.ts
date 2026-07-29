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
  'Hexagram',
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
  'I Ching',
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
  // I Ching line operations. All three are symmetric, hence bidirectional.
  'COMPLEMENT_OF', // 錯 — flip every line
  'INVERSE_OF', // 綜 — reverse the order of the lines
  'LINE_CHANGE', // one moving line: the transformation that makes it an oracle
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
  archetype_id: z.string().min(1).optional(),
  metadata: z.record(z.any()).optional(),
});

export type Node = z.infer<typeof NodeSchema>;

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

export const GraphSchema = z.object({
  nodes: z.array(NodeSchema),
  edges: z.array(EdgeSchema),
});

export type Graph = z.infer<typeof GraphSchema>;
