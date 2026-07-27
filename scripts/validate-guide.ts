// scripts/validate-guide.ts
//
// Validates guide/ against the real graph. Exits non-zero on any issue.
//
//   npx tsx scripts/validate-guide.ts

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { validateGuide } from '../src/validate-guide.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const graph = JSON.parse(readFileSync(join(root, 'data', 'graph.json'), 'utf-8'));
const ids = graph.nodes.map((n: { id: string }) => n.id);

const issues = validateGuide(join(root, 'guide'), ids);

if (issues.length === 0) {
  process.stdout.write(`guide/ validates against ${ids.length} graph nodes.\n`);
  process.exit(0);
}

process.stdout.write(`${issues.length} issue${issues.length === 1 ? '' : 's'}:\n`);
for (const issue of issues) process.stdout.write(`  • ${issue}\n`);
process.exit(1);
