// scripts/seed-paths.ts
//
// Seeds the 22 Paths of the Tree of Life together with their Hebrew letters and
// Tarot trumps, per Crowley's 777 (cols. I, IV, V).
//
// Baseline attributions are the Golden Dawn set that 777's tables print. Where
// Crowley later revised them, the revision is added as a SEPARATE edge carrying
// tradition: 'Thelemic' rather than overwriting the baseline — the point of the
// graph is that both readings coexist and stay individually citable.
//
// Re-runnable: nodes and edges that already exist are skipped, not duplicated.
//
//   npx tsx scripts/seed-paths.ts

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GraphManager } from '../src/graph.js';
import { NodeSchema, EdgeSchema } from '../src/schema.js';

const here = dirname(fileURLToPath(import.meta.url));
const GRAPH_PATH = join(here, '..', 'data', 'graph.json');

type LetterType = 'Mother' | 'Double' | 'Simple';

interface PathRow {
  num: number;
  letter: string;        // transliterated name, e.g. 'Aleph'
  glyph: string;
  gematria: number;
  letterType: LetterType;
  from: string;          // sephirah node id
  to: string;
  trumpNum: number;      // 0–21
  trumpRoman: string;
  trumpThoth: string;    // Thoth deck name
  trumpGD: string;       // Golden Dawn / Rider-Waite name
  attribution: string;   // element, planet, or zodiac sign
}

// 777 col. I (Key Scale), col. II (Hebrew letter), col. XIV (Tarot trump).
// Column identities verified against the editions on 2026-07-27; see
// docs/superpowers/audits/2026-07-27-citation-audit.md.
const PATHS: PathRow[] = [
  { num: 11, letter: 'Aleph',  glyph: 'א', gematria: 1,   letterType: 'Mother', from: 'kether-qabalah',    to: 'chokmah-qabalah',   trumpNum: 0,  trumpRoman: '0',    trumpThoth: 'The Fool',        trumpGD: 'The Fool',            attribution: 'Air' },
  { num: 12, letter: 'Beth',   glyph: 'ב', gematria: 2,   letterType: 'Double', from: 'kether-qabalah',    to: 'binah-qabalah',     trumpNum: 1,  trumpRoman: 'I',    trumpThoth: 'The Magus',       trumpGD: 'The Magician',        attribution: 'Mercury' },
  { num: 13, letter: 'Gimel',  glyph: 'ג', gematria: 3,   letterType: 'Double', from: 'kether-qabalah',    to: 'tiphareth-qabalah', trumpNum: 2,  trumpRoman: 'II',   trumpThoth: 'The Priestess',   trumpGD: 'The High Priestess',  attribution: 'Moon' },
  { num: 14, letter: 'Daleth', glyph: 'ד', gematria: 4,   letterType: 'Double', from: 'chokmah-qabalah',   to: 'binah-qabalah',     trumpNum: 3,  trumpRoman: 'III',  trumpThoth: 'The Empress',     trumpGD: 'The Empress',         attribution: 'Venus' },
  { num: 15, letter: 'Heh',    glyph: 'ה', gematria: 5,   letterType: 'Simple', from: 'chokmah-qabalah',   to: 'tiphareth-qabalah', trumpNum: 4,  trumpRoman: 'IV',   trumpThoth: 'The Emperor',     trumpGD: 'The Emperor',         attribution: 'Aries' },
  { num: 16, letter: 'Vau',    glyph: 'ו', gematria: 6,   letterType: 'Simple', from: 'chokmah-qabalah',   to: 'chesed-qabalah',    trumpNum: 5,  trumpRoman: 'V',    trumpThoth: 'The Hierophant',  trumpGD: 'The Hierophant',      attribution: 'Taurus' },
  { num: 17, letter: 'Zain',   glyph: 'ז', gematria: 7,   letterType: 'Simple', from: 'binah-qabalah',     to: 'tiphareth-qabalah', trumpNum: 6,  trumpRoman: 'VI',   trumpThoth: 'The Lovers',      trumpGD: 'The Lovers',          attribution: 'Gemini' },
  { num: 18, letter: 'Cheth',  glyph: 'ח', gematria: 8,   letterType: 'Simple', from: 'binah-qabalah',     to: 'geburah-qabalah',   trumpNum: 7,  trumpRoman: 'VII',  trumpThoth: 'The Chariot',     trumpGD: 'The Chariot',         attribution: 'Cancer' },
  { num: 19, letter: 'Teth',   glyph: 'ט', gematria: 9,   letterType: 'Simple', from: 'chesed-qabalah',    to: 'geburah-qabalah',   trumpNum: 11, trumpRoman: 'XI',   trumpThoth: 'Lust',            trumpGD: 'Strength',            attribution: 'Leo' },
  { num: 20, letter: 'Yod',    glyph: 'י', gematria: 10,  letterType: 'Simple', from: 'chesed-qabalah',    to: 'tiphareth-qabalah', trumpNum: 9,  trumpRoman: 'IX',   trumpThoth: 'The Hermit',      trumpGD: 'The Hermit',          attribution: 'Virgo' },
  { num: 21, letter: 'Kaph',   glyph: 'כ', gematria: 20,  letterType: 'Double', from: 'chesed-qabalah',    to: 'netzach-qabalah',   trumpNum: 10, trumpRoman: 'X',    trumpThoth: 'Fortune',         trumpGD: 'Wheel of Fortune',    attribution: 'Jupiter' },
  { num: 22, letter: 'Lamed',  glyph: 'ל', gematria: 30,  letterType: 'Simple', from: 'geburah-qabalah',   to: 'tiphareth-qabalah', trumpNum: 8,  trumpRoman: 'VIII', trumpThoth: 'Adjustment',      trumpGD: 'Justice',             attribution: 'Libra' },
  { num: 23, letter: 'Mem',    glyph: 'מ', gematria: 40,  letterType: 'Mother', from: 'geburah-qabalah',   to: 'hod-qabalah',       trumpNum: 12, trumpRoman: 'XII',  trumpThoth: 'The Hanged Man',  trumpGD: 'The Hanged Man',      attribution: 'Water' },
  { num: 24, letter: 'Nun',    glyph: 'נ', gematria: 50,  letterType: 'Simple', from: 'tiphareth-qabalah', to: 'netzach-qabalah',   trumpNum: 13, trumpRoman: 'XIII', trumpThoth: 'Death',           trumpGD: 'Death',               attribution: 'Scorpio' },
  { num: 25, letter: 'Samekh', glyph: 'ס', gematria: 60,  letterType: 'Simple', from: 'tiphareth-qabalah', to: 'yesod-qabalah',     trumpNum: 14, trumpRoman: 'XIV',  trumpThoth: 'Art',             trumpGD: 'Temperance',          attribution: 'Sagittarius' },
  { num: 26, letter: 'Ayin',   glyph: 'ע', gematria: 70,  letterType: 'Simple', from: 'tiphareth-qabalah', to: 'hod-qabalah',       trumpNum: 15, trumpRoman: 'XV',   trumpThoth: 'The Devil',       trumpGD: 'The Devil',           attribution: 'Capricorn' },
  { num: 27, letter: 'Peh',    glyph: 'פ', gematria: 80,  letterType: 'Double', from: 'netzach-qabalah',   to: 'hod-qabalah',       trumpNum: 16, trumpRoman: 'XVI',  trumpThoth: 'The Tower',       trumpGD: 'The Tower',           attribution: 'Mars' },
  { num: 28, letter: 'Tzaddi', glyph: 'צ', gematria: 90,  letterType: 'Simple', from: 'netzach-qabalah',   to: 'yesod-qabalah',     trumpNum: 17, trumpRoman: 'XVII', trumpThoth: 'The Star',        trumpGD: 'The Star',            attribution: 'Aquarius' },
  { num: 29, letter: 'Qoph',   glyph: 'ק', gematria: 100, letterType: 'Simple', from: 'netzach-qabalah',   to: 'malkuth-qabalah',   trumpNum: 18, trumpRoman: 'XVIII',trumpThoth: 'The Moon',        trumpGD: 'The Moon',            attribution: 'Pisces' },
  { num: 30, letter: 'Resh',   glyph: 'ר', gematria: 200, letterType: 'Double', from: 'hod-qabalah',       to: 'yesod-qabalah',     trumpNum: 19, trumpRoman: 'XIX',  trumpThoth: 'The Sun',         trumpGD: 'The Sun',             attribution: 'Sun' },
  { num: 31, letter: 'Shin',   glyph: 'ש', gematria: 300, letterType: 'Mother', from: 'hod-qabalah',       to: 'malkuth-qabalah',   trumpNum: 20, trumpRoman: 'XX',   trumpThoth: 'The Aeon',        trumpGD: 'Judgement',           attribution: 'Fire' },
  { num: 32, letter: 'Tau',    glyph: 'ת', gematria: 400, letterType: 'Double', from: 'yesod-qabalah',     to: 'malkuth-qabalah',   trumpNum: 21, trumpRoman: 'XXI',  trumpThoth: 'The Universe',    trumpGD: 'The World',           attribution: 'Saturn' },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const pathId = (p: PathRow) => `path-${p.num}-${p.letter.toLowerCase()}`;
const letterId = (p: PathRow) => `letter-${p.letter.toLowerCase()}`;
const trumpId = (p: PathRow) => `tarot-${p.trumpNum}-${slug(p.trumpThoth.replace(/^The /, ''))}`;
const archetypeId = (p: PathRow) => `archetype-${p.num}-${p.letter.toLowerCase()}`;

const gm = new GraphManager(GRAPH_PATH);
gm.load();

let nodesAdded = 0;
let nodesSkipped = 0;
let edgesAdded = 0;
let edgesSkipped = 0;

function addNode(data: Record<string, unknown>): void {
  try {
    gm.addNode(NodeSchema.parse(data));
    nodesAdded++;
  } catch (err) {
    if ((err as Error).message.includes('already exists')) {
      nodesSkipped++;
      return;
    }
    throw err;
  }
}

function addEdge(data: Record<string, unknown>): void {
  try {
    gm.addEdge(EdgeSchema.parse(data));
    edgesAdded++;
  } catch (err) {
    if ((err as Error).message.includes('already exists')) {
      edgesSkipped++;
      return;
    }
    throw err;
  }
}

for (const p of PATHS) {
  const sephirahNames = [p.from, p.to].map(id => gm.getNode(id)?.label ?? id);

  addNode({
    id: pathId(p),
    label: `Path ${p.num} — ${p.letter}`,
    category: 'Path',
    tradition: 'Qabalah',
    description: `The ${p.num}th path, joining ${sephirahNames[0]} to ${sephirahNames[1]}, lettered ${p.letter} and attributed to ${p.attribution}`,
    archetype_id: archetypeId(p),
    metadata: { number: p.num, connects: [p.from, p.to], attribution: p.attribution },
  });

  addNode({
    id: letterId(p),
    label: `${p.letter} (${p.glyph})`,
    category: 'HebrewLetter',
    tradition: 'Qabalah',
    description: `The Hebrew letter ${p.letter}, a ${p.letterType} letter of value ${p.gematria}`,
    archetype_id: archetypeId(p),
    metadata: {
      glyph: p.glyph,
      transliteration: p.letter,
      gematria: p.gematria,
      letter_type: p.letterType,
    },
  });

  addNode({
    id: trumpId(p),
    label: p.trumpThoth,
    category: 'Tarot',
    tradition: 'Hermetic',
    description:
      p.trumpThoth === p.trumpGD
        ? `Trump ${p.trumpRoman}, attributed to ${p.attribution}`
        : `Trump ${p.trumpRoman}, attributed to ${p.attribution}; titled "${p.trumpGD}" in the Golden Dawn and Rider-Waite decks`,
    archetype_id: archetypeId(p),
    metadata: {
      number: p.trumpNum,
      roman: p.trumpRoman,
      thoth_name: p.trumpThoth,
      golden_dawn_name: p.trumpGD,
      attribution: p.attribution,
    },
  });

  // Path → its two termini. Asymmetric: a path is *of* a Sephirah, not vice versa.
  for (const sephirah of [p.from, p.to]) {
    addEdge({
      source: pathId(p),
      target: sephirah,
      relationship_type: 'PATH_OF',
      weight: 1.0,
      inverse_label: 'HAS_PATH',
      bidirectional: false,
      tradition: 'Qabalah',
      notes: `Crowley, 777, col. I (Key Scale) numbers this path ${p.num}; its termini are read from the Tree of Life diagram, not from col. I`,
    });
  }

  addEdge({
    source: pathId(p),
    target: letterId(p),
    relationship_type: 'CORRESPONDS_TO',
    weight: 1.0,
    bidirectional: true,
    tradition: 'Qabalah',
    notes: 'Crowley, 777, col. II (Hebrew names of Numbers and Letters)',
  });

  addEdge({
    source: pathId(p),
    target: trumpId(p),
    relationship_type: 'CORRESPONDS_TO',
    weight: 1.0,
    bidirectional: true,
    tradition: 'Hermetic',
    notes: 'Crowley, 777, col. XIV (General Attributions of the Tarot)',
  });
}

// --- Thelemic revision: "Tzaddi is not the Star" (Liber AL vel Legis I:57) ---
//
// Crowley swapped the Emperor and the Star. 777's printed tables predate the
// revision, so the baseline edges above stand; these record the later reading
// alongside them at a lower weight rather than replacing it. Which of the letter
// or the zodiacal sign travels with the swapped card is disputed among
// commentators, so the edges are deliberately confined to path→trump.
const heh = PATHS.find(p => p.letter === 'Heh')!;
const tzaddi = PATHS.find(p => p.letter === 'Tzaddi')!;

addEdge({
  source: pathId(heh),
  target: trumpId(tzaddi), // The Star
  relationship_type: 'CORRESPONDS_TO',
  weight: 0.9,
  bidirectional: true,
  tradition: 'Thelemic',
  notes:
    'Liber AL vel Legis I:57 "but Tzaddi is not the Star"; Crowley\'s New Comment thereon reassigns the Star to Heh, against 777 col. XIV. Spelt out in full in The Book of Thoth',
});

addEdge({
  source: pathId(tzaddi),
  target: trumpId(heh), // The Emperor
  relationship_type: 'CORRESPONDS_TO',
  weight: 0.9,
  bidirectional: true,
  tradition: 'Thelemic',
  notes:
    'Liber AL vel Legis I:57 "but Tzaddi is not the Star"; Crowley\'s New Comment thereon reassigns the Emperor to Tzaddi, against 777 col. XIV. Spelt out in full in The Book of Thoth',
});

gm.save();

process.stdout.write(
  `Seeded 22 paths.\n` +
    `  nodes: +${nodesAdded} added, ${nodesSkipped} already present\n` +
    `  edges: +${edgesAdded} added, ${edgesSkipped} already present\n` +
    `  graph now holds ${gm.getGraph().nodes.length} nodes / ${gm.getGraph().edges.length} edges\n`
);
