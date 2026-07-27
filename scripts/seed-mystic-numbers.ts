// scripts/seed-mystic-numbers.ts
//
// Seeds col. X, "The Mystic Numbers of the Sephiroth", filling the Number
// category that has been empty since the schema was written.
//
// The column is not a list. Every entry is the nth triangular number — the sum
// of every integer up to the Sephirah's own number:
//
//   Kether  1  = 1
//   Chokmah 3  = 1+2
//   Binah   6  = 1+2+3
//   ...
//   Malkuth 55 = 1+2+...+10
//
// Verified against the printed table row by row, and against n(n+1)/2 for all
// ten. A column with a generating rule is exactly the kind of thing the
// comprehension layer exists to teach, so this is seeded as data a thread can
// later stand on.
//
//   npx tsx scripts/seed-mystic-numbers.ts

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GraphManager } from '../src/graph.js';
import { NodeSchema, EdgeSchema } from '../src/schema.js';

const here = dirname(fileURLToPath(import.meta.url));
const gm = new GraphManager(join(here, '..', 'data', 'graph.json'));
gm.load();

const SEPHIROTH: [number, string, string][] = [
  [1, 'kether-qabalah', 'Kether'],
  [2, 'chokmah-qabalah', 'Chokmah'],
  [3, 'binah-qabalah', 'Binah'],
  [4, 'chesed-qabalah', 'Chesed'],
  [5, 'geburah-qabalah', 'Geburah'],
  [6, 'tiphareth-qabalah', 'Tiphareth'],
  [7, 'netzach-qabalah', 'Netzach'],
  [8, 'hod-qabalah', 'Hod'],
  [9, 'yesod-qabalah', 'Yesod'],
  [10, 'malkuth-qabalah', 'Malkuth'],
];

/** The nth triangular number. Every col. X entry is one of these. */
const triangular = (n: number) => (n * (n + 1)) / 2;

let nodesAdded = 0;
let nodesSkipped = 0;
let edgesAdded = 0;
let edgesSkipped = 0;

function add(fn: () => void, onSkip: () => void): void {
  try {
    fn();
  } catch (err) {
    if ((err as Error).message.includes('already exists')) return onSkip();
    throw err;
  }
}

for (const [n, sephirahId, sephirahName] of SEPHIROTH) {
  const value = triangular(n);
  const id = `number-${value}`;
  const summands = n === 1 ? '1' : `1 + 2 + … + ${n}`;

  add(
    () => {
      gm.addNode(
        NodeSchema.parse({
          id,
          label: String(value),
          category: 'Number',
          tradition: 'Qabalah',
          description: `The mystic number of ${sephirahName} — ${summands}, the sum of every integer up to ${n}`,
          metadata: {
            value,
            sephirah_number: n,
            rule: 'n(n+1)/2',
            summands: n,
          },
        })
      );
      nodesAdded++;
    },
    () => nodesSkipped++
  );

  add(
    () => {
      gm.addEdge(
        EdgeSchema.parse({
          source: sephirahId,
          target: id,
          relationship_type: 'CORRESPONDS_TO',
          weight: 1.0,
          bidirectional: true,
          tradition: 'Qabalah',
          notes: `Crowley, 777, col. X (The Mystic Numbers of the Sephiroth) — the ${n}th triangular number`,
        })
      );
      edgesAdded++;
    },
    () => edgesSkipped++
  );
}

gm.save();

process.stdout.write(
  `Mystic numbers: +${nodesAdded} nodes (${nodesSkipped} present), +${edgesAdded} edges (${edgesSkipped} present)\n` +
    `Graph now holds ${gm.getGraph().nodes.length} nodes / ${gm.getGraph().edges.length} edges.\n`
);
