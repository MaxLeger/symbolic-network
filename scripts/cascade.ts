// scripts/cascade.ts
//
// The film grammar, made runnable. See docs/FILM-GRAMMAR.md.
//
// Three checks, each one a craft failure mode turned into arithmetic:
//
//   1. CASCADE     -- does the bible regenerate cells nobody specified, or is it a mood board?
//   2. EQUIVARIANCE -- does a layer authored for OTHER reasons respect the mirror? A layer the
//                      author mirrored on purpose proves nothing; that is in-sample fit.
//   3. CUT WALK    -- Hamming distance between consecutive scene states. 1 reads clean,
//                      2-3 is a jolt, all-n is a hard reset.
//
//   npx tsx scripts/cascade.ts film/example-spine.json

import { readFileSync } from 'node:fs';

const path = process.argv[2] ?? 'film/example-spine.json';
const spine = JSON.parse(readFileSync(path, 'utf8'));

const positions: { id: number; name: string }[] = spine.positions;
const mirror: { pairs: [number, number][]; fixed: number[] } = spine.mirror;
const layers: Record<string, { authored_from: string; cells: Record<string, string> }> =
  spine.layers;

const sigma = (p: number): number => {
  for (const [a, b] of mirror.pairs) {
    if (p === a) return b;
    if (p === b) return a;
  }
  return p;
};

console.log(`\n${spine.title}`);
console.log(`${positions.length} positions, mirror fixes ${mirror.fixed.join(',')}\n`);

// --- 1. undefined cells + coverage ---------------------------------------
console.log('COVERAGE');
let undefinedCells = 0;
for (const [name, layer] of Object.entries(layers)) {
  const missing = positions.filter((p) => layer.cells[String(p.id)] === undefined);
  if (missing.length) undefinedCells += missing.length;
  console.log(
    `  ${name.padEnd(10)} ${positions.length - missing.length}/${positions.length}` +
      (missing.length ? `  MISSING at ${missing.map((m) => m.id).join(',')}` : '')
  );
}

// --- 2. equivariance: does each layer respect the mirror? ----------------
console.log('\nEQUIVARIANCE UNDER THE MIRROR');
console.log('  (a layer authored FROM the spine cannot test it -- that is in-sample)');

let testedLayers = 0;
let passedLayers = 0;

/**
 * A layer is equivariant if the mirror induces a WELL-DEFINED INVOLUTION on its values.
 *
 * Two ways to pass, and the second is the interesting one:
 *   INVARIANT -- value(sigma(p)) === value(p). The layer is unmoved by the mirror.
 *   CONJUGATE -- value(sigma(p)) === f(value(p)) for some involution f that is not the identity.
 *                The layer INVERTS across the mirror: cold white <-> warm white, FR <-> EN.
 *
 * The corpus case was conjugate, not invariant: sigma(Fire) = Water exactly, while Air and Earth
 * sat on the crease unmoved. Testing only for invariance scores the richer case as a failure.
 *
 * It is BROKEN when no consistent f exists -- when the same value maps to two different things
 * on different sides, so the mirror is not acting on the layer at all.
 */
function equivariance(cells: Record<string, string>) {
  const f = new Map<string, string>();
  const breaks: string[] = [];

  for (const p of positions) {
    const from = cells[String(p.id)];
    const to = cells[String(sigma(p.id))];
    if (from === undefined || to === undefined) continue;
    const seen = f.get(from);
    if (seen !== undefined && seen !== to) {
      breaks.push(`"${from}" maps to both "${seen}" and "${to}"`);
      continue;
    }
    f.set(from, to);
  }

  // must be an involution: f(f(x)) === x
  for (const [x, fx] of f) {
    if (f.get(fx) !== x) breaks.push(`not an involution: "${x}" -> "${fx}" -> "${f.get(fx)}"`);
  }

  const moved = [...f].filter(([x, fx]) => x !== fx);
  const kind = breaks.length ? 'BROKEN' : moved.length === 0 ? 'INVARIANT' : 'CONJUGATE';
  return { kind, breaks, moved };
}

for (const [name, layer] of Object.entries(layers)) {
  const inSample = layer.authored_from === 'spine';
  const { kind, breaks, moved } = equivariance(layer.cells);
  const holds = kind !== 'BROKEN';

  if (!inSample) {
    testedLayers++;
    if (holds) passedLayers++;
  }

  console.log(
    `  ${name.padEnd(10)} ${kind.padEnd(10)} ` +
      `${inSample ? 'in-sample, does not count' : 'INDEPENDENT — counts'}`
  );
  if (kind === 'CONJUGATE') {
    const shown = moved.filter(([x, fx]) => x < fx);
    for (const [x, fx] of shown) console.log(`      "${x}" <-> "${fx}"`);
  }
  for (const b of breaks) console.log(`      ${b}`);
}

console.log(
  `\n  independent layers respecting the mirror: ${passedLayers}/${testedLayers}` +
    (testedLayers === 0 ? '  — nothing tests the mirror; it is decoration' : '')
);

// --- 3. the cut walk ------------------------------------------------------
const axes: string[] = spine.scene_axes;
const cuts: { scene: string; position: number; state: string }[] = spine.cuts;

const hamming = (a: string, b: string) => [...a].filter((c, i) => c !== b[i]).length;

console.log(`\nCUT WALK  (${axes.length} axes = ${2 ** axes.length} possible scene states)`);
console.log('  from   to     d   reads as');

const histogram: Record<number, number> = {};
for (let i = 1; i < cuts.length; i++) {
  const prev = cuts[i - 1];
  const cur = cuts[i];
  const d = hamming(prev.state, cur.state);
  histogram[d] = (histogram[d] ?? 0) + 1;

  const flipped = axes.filter((_, k) => prev.state[k] !== cur.state[k]);
  const reads =
    d === 0 ? 'no change — same state, is this cut doing work?'
    : d === 1 ? `clean — ${flipped[0]}`
    : d <= 3 ? `jolt — ${flipped.join(', ')}`
    : d === axes.length ? 'HARD RESET — every axis'
    : `heavy — ${flipped.join(', ')}`;

  console.log(`  ${prev.scene.padEnd(6)} ${cur.scene.padEnd(6)} ${d}   ${reads}`);
}

console.log('\n  distribution:');
for (const d of Object.keys(histogram).map(Number).sort((a, b) => a - b)) {
  console.log(`    d=${d}  ${'#'.repeat(histogram[d])} (${histogram[d]})`);
}

// --- verdict --------------------------------------------------------------
console.log('\nVERDICT');
if (undefinedCells) console.log(`  ${undefinedCells} undefined cells — a layer is multi- or un-valued`);
if (testedLayers === 0) {
  console.log('  MOOD BOARD RISK: every layer was authored from the spine, so the mirror is');
  console.log('  imposed rather than discovered. Nothing here could have come out false.');
} else if (passedLayers === testedLayers) {
  console.log(`  The mirror survives ${testedLayers} independent layer(s). It is a real constraint,`);
  console.log('  and it should now generate decisions you would not otherwise have made.');
} else {
  console.log(`  The mirror fails ${testedLayers - passedLayers} of ${testedLayers} independent layer(s).`);
  console.log('  Either the mirror is wrong, or those layers are carrying a different structure.');
  console.log('  Both are findings. Neither is fixed by overwriting the layer to match.');
}
