// scripts/seed-deities.ts
//
// Seeds cols. XXXIV (Some Greek Gods) and XXXV (Some Roman Gods) for rows 1-10,
// filling the Deity category — empty since the schema was written, and the
// category the whole archetype_id design was built for.
//
// Each column names several gods per row. Only the first-named primary is
// seeded here; the editor's bracketed additions and the secondary names are
// left for later. Crowley's reasoning, where he gives it, is carried in notes.
//
// Two things this surfaces, both recorded rather than worked around:
//
// 1. Deities occupy MORE THAN ONE ROW. Jupiter stands at rows 1 and 4; Zeus at
//    1 and 9. `archetype_id` is a single field and assumes one node sits in one
//    archetypal slot, which is true of a metal and false of a god. Multi-slot
//    deities therefore carry no archetype_id and are joined by edges alone.
//
// 2. The columns are NOT mythologically parallel. Roman row 4 is Jupiter;
//    Greek row 4 is Poseidon. Jupiter and Zeus are the same god in comparative
//    religion and do not occupy the same primary rows here. The table places by
//    function, not by identity.
//
//   npx tsx scripts/seed-deities.ts

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GraphManager } from '../src/graph.js';
import { NodeSchema, EdgeSchema } from '../src/schema.js';

const here = dirname(fileURLToPath(import.meta.url));
const gm = new GraphManager(join(here, '..', 'data', 'graph.json'));
gm.load();

const SEPHIRAH_BY_ROW: Record<number, string> = {
  1: 'kether-qabalah', 2: 'chokmah-qabalah', 3: 'binah-qabalah', 4: 'chesed-qabalah',
  5: 'geburah-qabalah', 6: 'tiphareth-qabalah', 7: 'netzach-qabalah', 8: 'hod-qabalah',
  9: 'yesod-qabalah', 10: 'malkuth-qabalah',
};

const ARCHETYPE_BY_ROW: Record<number, string> = {
  1: 'archetype-1-kether', 2: 'archetype-2-chokmah', 3: 'archetype-3-binah',
  4: 'archetype-4-chesed', 5: 'archetype-5-geburah', 6: 'archetype-6-tiphareth',
  7: 'archetype-7-netzach', 8: 'archetype-8-hod', 9: 'archetype-9-yesod',
  10: 'archetype-10-malkuth',
};

interface Attribution {
  name: string;
  tradition: 'Roman' | 'Greek';
  rows: number[];
  column: string;
  reason?: string;
}

const DEITIES: Attribution[] = [
  // Col. XXXV — Some Roman Gods. Reasons quoted from Crowley's own notes.
  { name: 'Jupiter', tradition: 'Roman', rows: [1, 4], column: 'XXXV', reason: 'the Supreme Creator at 1; the Father at 4' },
  { name: 'Janus', tradition: 'Roman', rows: [2], column: 'XXXV', reason: 'Janus is the Dyad' },
  { name: 'Juno', tradition: 'Roman', rows: [3], column: 'XXXV', reason: 'dark lunar, limited, or maternal character' },
  { name: 'Mars', tradition: 'Roman', rows: [5], column: 'XXXV', reason: 'the War God' },
  { name: 'Apollo', tradition: 'Roman', rows: [6], column: 'XXXV', reason: 'the Sun God' },
  { name: 'Venus', tradition: 'Roman', rows: [7], column: 'XXXV', reason: 'Goddess of Love' },
  { name: 'Mercury', tradition: 'Roman', rows: [8], column: 'XXXV', reason: 'God of Thought' },
  { name: 'Diana', tradition: 'Roman', rows: [9], column: 'XXXV', reason: 'Goddess of the Moon' },
  { name: 'Ceres', tradition: 'Roman', rows: [10], column: 'XXXV', reason: 'Goddess of Earth' },

  // Col. XXXIV — Some Greek Gods. First-named primary per row.
  { name: 'Zeus', tradition: 'Greek', rows: [1, 9], column: 'XXXIV' },
  { name: 'Athena', tradition: 'Greek', rows: [2], column: 'XXXIV' },
  { name: 'Cybele', tradition: 'Greek', rows: [3], column: 'XXXIV' },
  { name: 'Poseidon', tradition: 'Greek', rows: [4], column: 'XXXIV' },
  { name: 'Ares', tradition: 'Greek', rows: [5], column: 'XXXIV' },
  { name: 'Iacchus', tradition: 'Greek', rows: [6], column: 'XXXIV' },
  { name: 'Aphrodite', tradition: 'Greek', rows: [7], column: 'XXXIV' },
  { name: 'Hermes', tradition: 'Greek', rows: [8], column: 'XXXIV' },
  { name: 'Persephone', tradition: 'Greek', rows: [10], column: 'XXXIV' },
];

let nodes = 0, nodesSkipped = 0, edges = 0, edgesSkipped = 0;

function attempt(fn: () => void, onSkip: () => void): void {
  try { fn(); } catch (err) {
    if ((err as Error).message.includes('already exists')) return onSkip();
    throw err;
  }
}

for (const d of DEITIES) {
  const id = `deity-${d.name.toLowerCase()}-${d.tradition.toLowerCase()}`;
  const multiSlot = d.rows.length > 1;
  const places = d.rows.join(' and ');

  attempt(() => {
    gm.addNode(NodeSchema.parse({
      id,
      label: d.name,
      category: 'Deity',
      tradition: d.tradition,
      description: `${d.tradition} god, placed at position${multiSlot ? 's' : ''} ${places} of the Key Scale`,
      // A single archetype_id cannot express a god standing in two slots, so it
      // is set only where the attribution is unambiguous.
      ...(multiSlot ? {} : { archetype_id: ARCHETYPE_BY_ROW[d.rows[0]] }),
      metadata: { rows: d.rows, column: d.column, multi_slot: multiSlot },
    }));
    nodes++;
  }, () => nodesSkipped++);

  for (const row of d.rows) {
    attempt(() => {
      gm.addEdge(EdgeSchema.parse({
        source: SEPHIRAH_BY_ROW[row],
        target: id,
        relationship_type: 'CORRESPONDS_TO',
        weight: 1.0,
        bidirectional: true,
        tradition: d.tradition,
        notes: `Crowley, 777, col. ${d.column} (Some ${d.tradition} Gods), row ${row}`
          + (d.reason ? ` — ${d.reason}` : ''),
      }));
      edges++;
    }, () => edgesSkipped++);
  }
}

gm.save();

process.stdout.write(
  `Deities: +${nodes} nodes (${nodesSkipped} present), +${edges} edges (${edgesSkipped} present)\n` +
  `Graph now holds ${gm.getGraph().nodes.length} nodes / ${gm.getGraph().edges.length} edges.\n`
);
