// scripts/seed-iching-structure.ts
//
// Seeds the STRUCTURE of the I Ching -- and nothing else.
//
// A hexagram is six binary lines, so the 64 of them are the 64 six-bit strings. That is a
// definition, not a textual claim, and it needs no edition: it can be regenerated from scratch
// by anyone. Same for the tradition's two native operations:
//
//   COMPLEMENT_OF  (錯)  flip every line
//   INVERSE_OF     (綜)  reverse the order of the lines
//
// Both are involutions, so every edge is bidirectional.
//
// WHAT THIS SCRIPT DELIBERATELY DOES NOT SEED: hexagram names, King Wen numbers, judgements,
// trigram meanings, or any correspondence to anything. All of those are textual and there is no
// I Ching edition in sources/ yet (gap G-2). Writing them from memory is the exact failure this
// project exists to prevent.
//
// Convention, declared rather than claimed: the string is written BOTTOM LINE FIRST, because
// I Ching lines are counted from the bottom up. "100000" is a yang line at the bottom with five
// yin above it. 1 = yang (solid), 0 = yin (broken).
//
//   npx tsx scripts/seed-iching-structure.ts          # dry run
//   npx tsx scripts/seed-iching-structure.ts --write  # actually write

import { GraphManager } from '../src/graph.js';
import { NodeSchema, EdgeSchema } from '../src/schema.js';

const WRITE = process.argv.includes('--write');
const GRAPH_PATH = 'data/graph.json';

const STRUCTURAL_NOTE =
  'Structural, not attributional: a hexagram is six binary lines, so the 64 hexagrams are the ' +
  '64 six-bit strings. Regenerable from the definition alone; no edition is cited because none ' +
  'is needed. Lines are written bottom-first.';

const hexagrams = [...Array(64).keys()].map((i) => i.toString(2).padStart(6, '0'));
const complement = (h: string) => [...h].map((c) => (c === '1' ? '0' : '1')).join('');
const inverse = (h: string) => [...h].reverse().join('');
const id = (h: string) => `hexagram-${h}`;

const yang = (h: string) => [...h].filter((c) => c === '1').length;

const gm = new GraphManager(GRAPH_PATH);
gm.load();

/**
 * Re-running this script must be a no-op, not an error. These edges are bidirectional, so an
 * existing edge may be stored in either direction.
 */
const edgeExists = (source: string, target: string, type: string): boolean =>
  gm
    .getGraph()
    .edges.some(
      (e: any) =>
        e.relationship_type === type &&
        ((e.source === source && e.target === target) ||
          (e.source === target && e.target === source))
    );

let nodesAdded = 0;
for (const h of hexagrams) {
  if (gm.getNode(id(h))) continue;
  const selfInverse = inverse(h) === h;
  gm.addNode(
    NodeSchema.parse({
      id: id(h),
      label: h,
      category: 'Hexagram',
      tradition: 'I Ching',
      description:
        `Six lines, bottom first: ${h}. ${yang(h)} yang, ${6 - yang(h)} yin` +
        `${selfInverse ? '; unchanged by inversion (palindromic)' : ''}.`,
      metadata: { yang: yang(h), self_inverse: selfInverse },
    })
  );
  nodesAdded++;
}

// Involutions: emit one edge per orbit of size 2, skipping fixed points.
let complementEdges = 0;
let inverseEdges = 0;
const seen = new Set<string>();

for (const h of hexagrams) {
  const c = complement(h);
  const key = [h, c].sort().join('|');
  if (c === h || seen.has(key)) continue; // no hexagram is its own complement
  seen.add(key);
  if (edgeExists(id(h), id(c), 'COMPLEMENT_OF')) continue;
  gm.addEdge(
    EdgeSchema.parse({
      source: id(h),
      target: id(c),
      relationship_type: 'COMPLEMENT_OF',
      weight: 1,
      bidirectional: true,
      tradition: 'I Ching',
      notes: STRUCTURAL_NOTE,
    })
  );
  complementEdges++;
}

seen.clear();
for (const h of hexagrams) {
  const r = inverse(h);
  const key = [h, r].sort().join('|');
  if (r === h || seen.has(key)) continue; // the 8 palindromes are fixed
  seen.add(key);
  if (edgeExists(id(h), id(r), 'INVERSE_OF')) continue;
  gm.addEdge(
    EdgeSchema.parse({
      source: id(h),
      target: id(r),
      relationship_type: 'INVERSE_OF',
      weight: 1,
      bidirectional: true,
      tradition: 'I Ching',
      notes: STRUCTURAL_NOTE,
    })
  );
  inverseEdges++;
}

// Single moving line. This is the operation that makes the I Ching an oracle rather than a
// table, and it is the one thing in this corpus that 777 has no equivalent of -- the Tree is a
// DAG with no composition law, so it cannot express "this becomes that".
//
// The relation is the 6-dimensional hypercube Q6: 64 vertices, every vertex degree 6, 192 edges.
let lineChangeEdges = 0;
seen.clear();
for (const h of hexagrams) {
  for (let line = 0; line < 6; line++) {
    const flipped = [...h];
    flipped[line] = flipped[line] === '1' ? '0' : '1';
    const other = flipped.join('');
    const key = [h, other].sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    if (edgeExists(id(h), id(other), 'LINE_CHANGE')) continue;
    gm.addEdge(
      EdgeSchema.parse({
        source: id(h),
        target: id(other),
        relationship_type: 'LINE_CHANGE',
        weight: 1,
        bidirectional: true,
        tradition: 'I Ching',
        notes: STRUCTURAL_NOTE,
        metadata: { line: line + 1 }, // 1 = bottom line
      })
    );
    lineChangeEdges++;
  }
}

// --- self-check before writing -------------------------------------------
const palindromes = hexagrams.filter((h) => inverse(h) === h).length;
const selfComplement = hexagrams.filter((h) => complement(h) === h).length;

// Assert the FINAL state of the graph, not what this run happened to add -- re-running must be
// a no-op that still verifies, otherwise the checks only pass on a clean slate.
const inGraph = (type: string) =>
  gm.getGraph().edges.filter((e: any) => e.relationship_type === type).length;
const hexNodes = gm.getGraph().nodes.filter((n: any) => n.category === 'Hexagram').length;

const checks: [string, boolean, string][] = [
  ['64 hexagram nodes', hexNodes === 64, `${hexNodes}`],
  ['0 self-complementary', selfComplement === 0, `${selfComplement}`],
  ['8 palindromes (inversion fixed points)', palindromes === 8, `${palindromes}`],
  ['32 complement pairs', inGraph('COMPLEMENT_OF') === 32, `${inGraph('COMPLEMENT_OF')}`],
  ['28 inverse pairs', inGraph('INVERSE_OF') === 28, `${inGraph('INVERSE_OF')}`],
  ['orbits account for all 64 under inversion', palindromes + inGraph('INVERSE_OF') * 2 === 64, ''],
  ['192 line-change edges (Q6)', inGraph('LINE_CHANGE') === 192, `${inGraph('LINE_CHANGE')}`],
  ['every hexagram has 6 line-change neighbours', (inGraph('LINE_CHANGE') * 2) / 64 === 6, ''],
];

console.log(`${WRITE ? 'WRITING' : 'DRY RUN'} — I Ching structure\n`);
console.log(`nodes: +${nodesAdded}   edges: +${complementEdges + inverseEdges + lineChangeEdges}`);
console.log(
  `  COMPLEMENT_OF ${complementEdges}   INVERSE_OF ${inverseEdges}   LINE_CHANGE ${lineChangeEdges}\n`
);

let ok = true;
for (const [name, pass, got] of checks) {
  if (!pass) ok = false;
  console.log(`  ${pass ? 'ok  ' : 'FAIL'} ${name}${got && !pass ? ` (got ${got})` : ''}`);
}

if (!ok) {
  console.error('\nself-check failed — refusing to write');
  process.exit(1);
}

if (WRITE) {
  gm.save();
  console.log('\nwritten to ' + GRAPH_PATH);
} else {
  console.log('\nnothing written. re-run with --write');
}

console.log(
  '\nNOT seeded, and awaiting a source (gap G-2): names, King Wen numbers, judgements,\n' +
    'trigram meanings, and every correspondence. Structure only.'
);
