// scripts/score-basis.ts
//
// Scores the mechanism basis in docs/MECHANISMS.md by held-out column prediction.
//
// The point is not the accuracy. The point is PROVENANCE.
//
// A rule that was read off the column it predicts will score 100% and mean nothing --
// that is curve-fitting, and it is what most claims about 777 actually are. A rule whose
// content comes from OTHER columns and still predicts a held-out one is doing real work.
//
// Each mechanism therefore declares which columns its content came from. If the target
// column appears in its own provenance, the run is marked IN-SAMPLE and the score is
// reported but does not count.
//
//   npx tsx scripts/score-basis.ts

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const graph = JSON.parse(
  readFileSync(join(here, '..', 'data', 'graph.json'), 'utf8')
) as { nodes: any[]; edges: any[] };

const byId = Object.fromEntries(graph.nodes.map((n) => [n.id, n]));
const rowOf = (id?: string): number | null => {
  const m = /^archetype-(\d+)-/.exec(id ?? '');
  return m ? Number(m[1]) : null;
};

/**
 * Every column an edge is attested in.
 *
 * An edge can carry more than one citation -- `addCitation` joins them with "; also ...".
 * Matching only the FIRST `col. N` silently drops the rest, which made col. XVII look like it
 * was missing row 1 when the entry was there all along, sharing an edge with col. XVI because
 * the Queen and Emperor scales give Kether the same colour.
 */
const columnsOf = (notes?: string): string[] => [
  ...new Set([...(notes ?? '').matchAll(/col\.\s*([IVXLC]+)/g)].map((m) => m[1])),
];

/**
 * The corpus as a sparse matrix: column -> row -> value labels.
 *
 * `valueCategory` says what the column is ABOUT (col. LXXXI is about Metals), because
 * an edge alone does not: a metals edge runs planet -> metal and BOTH endpoints carry an
 * archetype, so "the endpoint that isn't the Tree anchor" is ambiguous exactly where it
 * matters most. The row is the value's own archetype when it has one, else its partner's.
 */
function readCorpus(column: string, valueCategory: string): Record<number, string[]> {
  const cell: Record<number, string[]> = {};
  for (const e of graph.edges) {
    if (!columnsOf(e.notes).includes(column)) continue;
    const s = byId[e.source];
    const t = byId[e.target];

    const value = s?.category === valueCategory ? s : t?.category === valueCategory ? t : null;
    if (!value) continue;
    const partner = value === s ? t : s;

    const r = rowOf(value.archetype_id) ?? rowOf(partner?.archetype_id);
    if (r === null) continue;
    (cell[r] ??= []).push(value.label);
  }
  return cell;
}

/** Every column seeded in the corpus, regardless of whether a rule targets it. */
function seededColumnNames(): string[] {
  const cols = new Set<string>();
  for (const e of graph.edges) for (const c of columnsOf(e.notes)) cols.add(c);
  return [...cols];
}

type Mechanism = {
  id: string;
  name: string;
  target: string;
  /** What the target column is about — which node category carries its values. */
  valueCategory: string;
  /** Columns whose content this rule was built from. */
  provenance: string[];
  /** Predict the target column: row -> expected label. */
  predict: () => Record<number, string>;
};

// --- the basis -------------------------------------------------------------

const CHALDEAN = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];

// Planet -> Double letter. Read from col. II (the letter/planet table), NOT from col. LXXXI.
// Directly legible for rows 12 and 21; the rest triangulate via col. XIV. See G-1.
const PLANET_PATH: Record<string, number> = {
  Mercury: 12, Moon: 13, Venus: 14, Jupiter: 21, Mars: 27, Sun: 30, Saturn: 32,
};

// Planet -> metal. From the demon-seal table ("Rank Planet Metal", 1909:7213),
// a different table from col. LXXXI.
const PLANET_METAL: Record<string, string> = {
  Mercury: 'Quicksilver', Moon: 'Silver', Venus: 'Copper', Jupiter: 'Tin',
  Mars: 'Iron', Sun: 'Gold', Saturn: 'Lead',
};

const BASIS: Mechanism[] = [
  {
    id: 'M1',
    name: 'triangular numbers',
    target: 'X',
    valueCategory: 'Number',
    provenance: ['X'], // the rule was noticed BY looking at col. X
    predict: () => {
      const out: Record<number, string> = {};
      for (let n = 1; n <= 10; n++) out[n] = String((n * (n + 1)) / 2);
      return out;
    },
  },
  {
    id: 'M3',
    name: 'Chaldean descent',
    target: 'VI',
    valueCategory: 'Planet',
    provenance: ['VI'], // the ordering was read off col. VI
    predict: () => {
      const out: Record<number, string> = {};
      CHALDEAN.forEach((p, i) => (out[i + 3] = p));
      return out;
    },
  },
  {
    id: 'M4',
    name: 'sphere/path duality',
    target: 'LXXXI',
    valueCategory: 'Metal',
    provenance: ['II', 'XIV'], // disjoint from the target
    predict: () => {
      const out: Record<number, string> = {};
      for (const [planet, row] of Object.entries(PLANET_PATH)) {
        out[row] = PLANET_METAL[planet];
      }
      return out;
    },
  },
];

// --- scoring ---------------------------------------------------------------

const seededColumns = seededColumnNames();

console.log('HELD-OUT COLUMN PREDICTION\n');
console.log('mech  target      provenance      hit/n    sample');
console.log('-'.repeat(58));

let outOfSampleWins = 0;
for (const m of BASIS) {
  const predicted = m.predict();
  const actual = readCorpus(m.target, m.valueCategory);
  const rows = Object.keys(predicted).map(Number);

  let hit = 0;
  const misses: string[] = [];
  for (const r of rows) {
    const got = actual[r] ?? [];
    if (got.includes(predicted[r])) hit++;
    else misses.push(`row ${r}: predicted ${predicted[r]}, corpus has ${got.join('/') || '(nothing)'}`);
  }

  const inSample = m.provenance.includes(m.target);
  if (!inSample && hit === rows.length) outOfSampleWins++;

  console.log(
    `${m.id.padEnd(5)} col. ${m.target.padEnd(7)} ${m.provenance.join(',').padEnd(15)} ` +
      `${String(hit).padStart(2)}/${String(rows.length).padEnd(3)}   ` +
      `${inSample ? 'IN-SAMPLE (does not count)' : 'HELD OUT'}`
  );
  for (const miss of misses) console.log(`        ${miss}`);
}

// --- what the basis cannot touch ------------------------------------------

const covered = new Set(BASIS.map((m) => m.target));
const uncovered = seededColumns.filter((c) => !covered.has(c));

console.log('\nUNSCORED — no mechanism emits a prediction');
console.log(`  ${uncovered.sort().map((c) => `col. ${c}`).join(', ')}`);

console.log('\nSUMMARY');
console.log(`  seeded columns:            ${seededColumns.length}`);
console.log(`  columns any rule predicts: ${BASIS.length}`);
console.log(`  OUT-OF-SAMPLE WINS:        ${outOfSampleWins}`);
console.log(
  `\n  ${outOfSampleWins} of ${seededColumns.length} columns are predicted by a rule that was not fitted to them.`
);
console.log('  Everything else is description, not prediction.');
