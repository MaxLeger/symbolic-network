// scripts/seed-elements.ts
//
// Adds the six Sephirah -> Element attributions that col. XI states and the
// graph was missing.
//
// Col. XI, "The Elements, with their Planetary Rulers", assigns an element to
// every Sephirah and gives Crowley's reason for each:
//
//   Kether     Air    "the root of Air ... the balance of Fire and Water"
//   Chokmah    Fire   "the root of Fire, because of its creative nature"
//   Binah      Water  "receptive passivity, and its symbolism as the Great Sea"
//   Chesed     Water  "recipient of the male influence of the Supernals"
//   Geburah    Fire   "the energy and mobility of Geburah naturally suggests Fire"
//   Tiphareth  Air    "Microprosopus, who is Vau ... Vau being the letter of Air"
//   Netzach    Fire   "the devouring quality of love"
//   Hod        Water  "the reflecting quality of thought"
//   Yesod      Air    per Liber 418, Athyr XI
//
// Binah, Geburah, Tiphareth and Malkuth were already seeded. This adds the
// remaining six.
//
// Weight note: Tiphareth's attribution rests on a passage the Celephais editor
// marks corrupt in the printed edition and restores conjecturally, which is why
// its existing 0.8 stands. The six added here are stated plainly and take 1.0.
//
//   npx tsx scripts/seed-elements.ts

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GraphManager } from '../src/graph.js';
import { EdgeSchema } from '../src/schema.js';

const here = dirname(fileURLToPath(import.meta.url));
const gm = new GraphManager(join(here, '..', 'data', 'graph.json'));
gm.load();

const ADDITIONS: [string, string, string][] = [
  ['kether-qabalah', 'element-air', 'the root of Air, the balance of Fire and Water'],
  ['chokmah-qabalah', 'element-fire', 'the root of Fire, from its creative nature'],
  ['chesed-qabalah', 'element-water', 'recipient of the male influence of the Supernals'],
  ['netzach-qabalah', 'element-fire', 'the devouring quality of love'],
  ['hod-qabalah', 'element-water', 'the reflecting quality of thought'],
  ['yesod-qabalah', 'element-air', 'per Liber 418, Athyr XI'],
];

let added = 0;
let skipped = 0;

for (const [sephirah, element, reason] of ADDITIONS) {
  try {
    gm.addEdge(
      EdgeSchema.parse({
        source: sephirah,
        target: element,
        relationship_type: 'CORRESPONDS_TO',
        weight: 1.0,
        bidirectional: true,
        tradition: 'Qabalah',
        notes: `Crowley, 777, col. XI (The Elements, with their Planetary Rulers) — ${reason}`,
      })
    );
    added++;
  } catch (err) {
    if ((err as Error).message.includes('already exists')) {
      skipped++;
      continue;
    }
    throw err;
  }
}

// The three pre-existing element edges were seeded with hedged, unsourced notes
// before any edition was consulted. Col. XI supports all three, but not equally:
// the Celephais editor marks the Geburah–Tiphareth sentence corrupt in the
// printed edition, which reads "of Geburah naturally suggests Fire and Air",
// and restores it conjecturally. Geburah and Tiphareth therefore both rest on
// that restoration; Binah does not.
const RESTATED: [string, string, string][] = [
  [
    'binah-qabalah',
    'element-water',
    'Crowley, 777, col. XI (The Elements, with their Planetary Rulers) — "Binah of Water, because of its receptive passivity, and its symbolism as the Great Sea". Stated plainly.',
  ],
  [
    'geburah-qabalah',
    'element-fire',
    'Crowley, 777, col. XI — "the energy and mobility of Geburah naturally suggests Fire". The printed edition reads "Fire and Air" here; the Celephais editor marks the passage corrupt and restores it conjecturally.',
  ],
  [
    'tiphareth-qabalah',
    'element-air',
    'Crowley, 777, col. XI — Tiphareth is Microprosopus, who is Vau in Tetragrammaton, and Vau is the letter of Air. Rests on the same conjecturally restored passage as the Geburah attribution.',
  ],
];

let restated = 0;
for (const [source, target, notes] of RESTATED) {
  gm.updateEdgeNotes(source, target, 'CORRESPONDS_TO', notes);
  restated++;
}

gm.save();

process.stdout.write(
  `Added ${added} element attributions, skipped ${skipped} already present.\n` +
    `Restated ${restated} existing notes with their textual status.\n` +
    `Graph now holds ${gm.getGraph().nodes.length} nodes / ${gm.getGraph().edges.length} edges.\n`
);
