// scripts/seed-colours.ts
//
// Seeds cols. XV–XVIII, the four Scales of Colour, for rows 1–10. Fills the
// Color category, and with it the Four Worlds.
//
// Crowley, col. XV: "The four scales of colours (Columns XV–XVIII) are
// attributed to the four letters of Tetragrammaton." He states the King Scale's
// world outright — "the essential significance of colour in the Atziluthic
// world" — and the remaining three follow from the letters in order.
//
//   XV    King     Yod        Atziluth   stated by Crowley
//   XVI   Queen    Heh        Briah      follows from the Tetragrammaton order
//   XVII  Emperor  Vau        Yetzirah   follows
//   XVIII Empress  Heh final  Assiah     follows
//
// So the Four Worlds are not absent from the corpus — they are the axis the
// colour columns are built on, and a Sephirah has four colours because it has
// four worlds to be seen in.
//
// A colour node is keyed by name, so a colour recurring at different positions
// shows up as one node with several edges. That recurrence is information.
//
//   npx tsx scripts/seed-colours.ts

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
  9: 'yesod-qabalah', 10: 'malkuth-qabalah',
};

interface Scale {
  column: string;
  name: string;
  letter: string;
  world: string;
  sourced: boolean;
  rows: Record<number, string>;
}

const SCALES: Scale[] = [
  {
    column: 'XV', name: 'King', letter: 'Yod', world: 'Atziluth', sourced: true,
    rows: {
      1: 'Brilliance', 2: 'Pure soft blue', 3: 'Crimson', 4: 'Deep violet', 5: 'Orange',
      6: 'Clear pink rose', 7: 'Amber', 8: 'Violet purple', 9: 'Indigo', 10: 'Yellow',
    },
  },
  {
    column: 'XVI', name: 'Queen', letter: 'Heh', world: 'Briah', sourced: false,
    rows: {
      1: 'White brilliance', 2: 'Grey', 3: 'Black', 4: 'Blue', 5: 'Scarlet red',
      6: 'Yellow (gold)', 7: 'Emerald', 8: 'Orange', 9: 'Violet',
      10: 'Citrine, olive, russet, and black',
    },
  },
  {
    column: 'XVII', name: 'Emperor', letter: 'Vau', world: 'Yetzirah', sourced: false,
    rows: {
      1: 'White brilliance', 2: 'Blue pearl grey, like mother-of-pearl', 3: 'Dark brown',
      4: 'Deep purple', 5: 'Bright scarlet', 6: 'Rich salmon', 7: 'Bright yellow green',
      8: 'Red-russet', 9: 'Very dark purple', 10: 'As Queen scale, but flecked with gold',
    },
  },
  {
    column: 'XVIII', name: 'Empress', letter: 'Heh final', world: 'Assiah', sourced: false,
    rows: {
      1: 'White flecked gold', 2: 'White, flecked red, blue, and yellow', 3: 'Grey flecked pink',
      4: 'Deep azure flecked yellow', 5: 'Red flecked black', 6: 'Gold amber',
      7: 'Olive flecked gold', 8: 'Yellow-brown flecked white', 9: 'Citrine flecked azure',
      10: 'Black rayed yellow',
    },
  },
];

const slug = (s: string) =>
  s.toLowerCase().replace(/[(),]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

let nodes = 0, nodesSkipped = 0, edges = 0, edgesSkipped = 0;

function attempt(fn: () => void, onSkip: () => void): void {
  try { fn(); } catch (err) {
    if ((err as Error).message.includes('already exists')) return onSkip();
    throw err;
  }
}

for (const scale of SCALES) {
  for (const [rowStr, colour] of Object.entries(scale.rows)) {
    const row = Number(rowStr);
    const id = `color-${slug(colour)}`;

    attempt(() => {
      gm.addNode(NodeSchema.parse({
        id,
        label: colour,
        category: 'Color',
        tradition: 'Hermetic',
        description: `A colour of the Scales of Colour, first met in the ${scale.name} Scale at position ${row}`,
        metadata: { first_scale: scale.name, first_row: row },
      }));
      nodes++;
    }, () => nodesSkipped++);

    const citation =
      `Crowley, 777, col. ${scale.column} (The ${scale.name} Scale of Colour), row ${row}` +
      ` — the scales are attributed to the four letters of Tetragrammaton; ${scale.name} is ${scale.letter}, the world of ${scale.world}` +
      (scale.sourced ? ', which Crowley states outright' : ', which follows from the letters in order');

    // A colour repeating at the same position in another scale is the same
    // correspondence attested again, so it gains a citation rather than
    // being dropped by the duplicate guard.
    attempt(() => {
      gm.addEdge(EdgeSchema.parse({
        source: SEPHIRAH[row],
        target: id,
        relationship_type: 'CORRESPONDS_TO',
        weight: 1.0,
        bidirectional: true,
        tradition: 'Hermetic',
        notes: citation,
      }));
      edges++;
    }, () => {
      gm.addCitation(SEPHIRAH[row], id, 'CORRESPONDS_TO', citation);
      edgesSkipped++;
    });
  }
}

gm.save();

process.stdout.write(
  `Colours: +${nodes} nodes (${nodesSkipped} present), +${edges} edges (${edgesSkipped} present)\n` +
  `Graph now holds ${gm.getGraph().nodes.length} nodes / ${gm.getGraph().edges.length} edges.\n`
);
