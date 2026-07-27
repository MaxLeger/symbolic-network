// scripts/show-archetypes.ts
//
// Prints derived archetype membership for the whole graph, grouped by archetype.
// Membership is computed from edges by GraphManager.archetypesOf, not read from
// the stored archetype_id field, so a node may belong to several.
//
//   npx tsx scripts/show-archetypes.ts

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GraphManager } from '../src/graph.js';

const here = dirname(fileURLToPath(import.meta.url));
const gm = new GraphManager(join(here, '..', 'data', 'graph.json'));
gm.load();

const nodes = gm.getGraph().nodes;
const clusters = new Map<string, string[]>();
const multi: string[] = [];
const orphans: string[] = [];

for (const node of nodes) {
  const archetypes = gm.archetypesOf(node.id);
  if (archetypes.length === 0) orphans.push(node.id);
  if (archetypes.length > 1) multi.push(`${node.label} (${node.tradition}) → ${archetypes.join(' + ')}`);
  for (const a of archetypes) {
    if (!clusters.has(a)) clusters.set(a, []);
    clusters.get(a)!.push(`${node.label} (${node.tradition})`);
  }
}

const sephirahClusters = [...clusters.entries()]
  .filter(([a]) => /^archetype-(10|[1-9])-/.test(a))
  .sort((a, b) => Number(a[0].split('-')[1]) - Number(b[0].split('-')[1]));

process.stdout.write('SEPHIRAH ARCHETYPES — derived from edges\n\n');
for (const [archetype, members] of sephirahClusters) {
  process.stdout.write(`${archetype}\n  ${members.join(' · ')}\n\n`);
}

process.stdout.write(`MULTI-SLOT NODES (${multi.length})\n`);
for (const m of multi) process.stdout.write(`  ${m}\n`);

process.stdout.write(`\nNODES WITH NO ARCHETYPE: ${orphans.length}`);
if (orphans.length > 0) process.stdout.write(`\n  ${orphans.slice(0, 8).join(', ')}`);
process.stdout.write('\n');
