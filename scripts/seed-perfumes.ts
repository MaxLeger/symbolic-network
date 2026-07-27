// scripts/seed-perfumes.ts
//
// Seeds col. XLII, Perfumes, for rows 1-10. Fills Incense, the last empty
// category in the schema.
//
// Weight 0.8 throughout, and the reason is Crowley's own. He grades this
// column below the others in his note on it:
//
//   "These attributions are founded for the most part upon tradition. Some of
//    them are connected with legend, others are derived from clairvoyant
//    observation. The rational basis of attribution is, therefore, less
//    apparent in this column than in those of the Gods, Magical Weapons, etc."
//
// So the confidence is sourced rather than guessed — the author is telling us
// how far to trust his own table, and the weight records that.
//
// Row 9 is omitted. Its perfume cell is destroyed in this OCR, and the correct
// reading is not recoverable from the text on disk. Filling it from memory is
// exactly the failure this project already made once.
//
//   npx tsx scripts/seed-perfumes.ts

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GraphManager } from '../src/graph.js';
import { NodeSchema, EdgeSchema } from '../src/schema.js';

const here = dirname(fileURLToPath(import.meta.url));
const gm = new GraphManager(join(here, '..', 'data', 'graph.json'));
gm.load();

const SEPHIRAH: Record<number, string> = {
  1: 'kether-qabalah', 2: 'chokmah-qabalah', 3: 'binah-qabalah', 4: 'chesed-qabalah',
  5: 'geburah-qabalah', 6: 'tiphareth-qabalah', 7: 'netzach-qabalah', 8: 'hod-qabalah',
  10: 'malkuth-qabalah',
};

interface Perfume {
  row: number;
  name: string;
  also?: string;
  reason?: string;
}

const PERFUMES: Perfume[] = [
  { row: 1, name: 'Ambergris', reason: 'it has little perfume of its own but brings out the best of any it is mixed with, as Kether has no intrinsic quality but raises what it illuminates' },
  { row: 2, name: 'Musk', reason: 'its orchitic origin indicates Chokmah, the male aspect of the Work' },
  { row: 3, name: 'Myrrh', also: 'Civet', reason: 'myrrh is traditionally the odour of sorrow and bitterness, the dark and passive side of Binah; civet stands to musk as Binah to Chokmah, its origin being feminine' },
  { row: 4, name: 'Cedar' },
  { row: 5, name: 'Tobacco' },
  { row: 6, name: 'Olibanum' },
  { row: 7, name: 'Benzoin', also: 'Rose, Red Sandal' },
  { row: 8, name: 'Storax' },
  { row: 10, name: 'Dittany of Crete' },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

let nodes = 0, nodesSkipped = 0, edges = 0, edgesSkipped = 0;

function attempt(fn: () => void, onSkip: () => void): void {
  try { fn(); } catch (err) {
    if ((err as Error).message.includes('already exists')) return onSkip();
    throw err;
  }
}

for (const p of PERFUMES) {
  const id = `incense-${slug(p.name)}`;

  attempt(() => {
    gm.addNode(NodeSchema.parse({
      id,
      label: p.name,
      category: 'Incense',
      tradition: 'Hermetic',
      description: `A perfume of position ${p.row}${p.also ? `, listed with ${p.also}` : ''}`,
      metadata: { row: p.row, ...(p.also ? { listed_with: p.also } : {}) },
    }));
    nodes++;
  }, () => nodesSkipped++);

  const citation =
    `Crowley, 777, col. XLII (Perfumes), row ${p.row}` +
    (p.reason ? ` — ${p.reason}` : '') +
    '. Crowley notes this column rests largely on tradition, legend and clairvoyant observation, with a less apparent rational basis than the Gods or Magical Weapons.';

  attempt(() => {
    gm.addEdge(EdgeSchema.parse({
      source: SEPHIRAH[p.row],
      target: id,
      relationship_type: 'CORRESPONDS_TO',
      // Confidence taken from the author's own grading of his column.
      weight: 0.8,
      bidirectional: true,
      tradition: 'Hermetic',
      notes: citation,
    }));
    edges++;
  }, () => {
    gm.addCitation(SEPHIRAH[p.row], id, 'CORRESPONDS_TO', citation);
    edgesSkipped++;
  });
}

gm.save();

process.stdout.write(
  `Perfumes: +${nodes} nodes (${nodesSkipped} present), +${edges} edges (${edgesSkipped} present)\n` +
  `Row 9 omitted — its cell is destroyed in this OCR.\n` +
  `Graph now holds ${gm.getGraph().nodes.length} nodes / ${gm.getGraph().edges.length} edges.\n`
);
