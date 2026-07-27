// scripts/fix-citations.ts
//
// Corrects every edge citation in data/graph.json against the actual editions.
//
// The original citations were generated from memory during the 2026-07-26
// seeding run and never checked. See docs/superpowers/audits/2026-07-27-
// citation-audit.md for the full finding. Verified column identities, read
// from the Celephais electronic text of 777 Revised (1955), which reproduces
// the 1909 tables in facsimile:
//
//   COLUMN I     THE KEY SCALE
//   COLUMN II    Hebrew names of Numbers and Letters   <- the letters
//   COLUMN VI    THE HEAVENS OF ASSIAH                 <- the planetary spheres
//   COLUMN XI    THE ELEMENTS, WITH THEIR PLANETARY RULERS
//   COLUMN XIII  THE PATHS OF THE SEPHER YETZIRAH
//   COLUMN XIV   GENERAL ATTRIBUTIONS OF THE TAROT     <- the trumps
//   COLUMN LXXXI Metals  (Table III)                   <- keyed by path number
//
// Note on metals: col. LXXXI indexes by the Key Scale numbers of the planetary
// paths (12, 13, 14, 21, 27, 30, 32), not by Sephirah. The metal hangs off the
// double letter, not off the Sephirah the planet also answers to.
//
// Run: npx tsx scripts/fix-citations.ts

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { GraphManager } from '../src/graph.js';
import type { Relationship } from '../src/schema.js';

const here = dirname(fileURLToPath(import.meta.url));
const GRAPH_PATH = join(here, '..', 'data', 'graph.json');

const gm = new GraphManager(GRAPH_PATH);
gm.load();

const graph = gm.getGraph();
const nodeCategory = new Map(graph.nodes.map(n => [n.id, n.category]));

/** Key Scale number of a path node, from its own metadata. */
function pathNumber(id: string): number | undefined {
  const node = graph.nodes.find(n => n.id === id);
  const value = node?.metadata?.number;
  return typeof value === 'number' ? value : undefined;
}

/** The corrected citation for one edge, or null to leave it alone. */
function citationFor(source: string, target: string, type: Relationship): string | null {
  const from = nodeCategory.get(source);
  const to = nodeCategory.get(target);

  // Path -> its two Sephiroth termini.
  // Col. I numbers the paths 11-32; it does not state which Sephiroth a path
  // joins. That comes from the Tree diagram, so the claim is split from the
  // locator rather than being smuggled into it.
  if (type === 'PATH_OF' && from === 'Path' && to === 'Sephirah') {
    const n = pathNumber(source);
    return `Crowley, 777, col. I (Key Scale) numbers this path ${n}; its termini are read from the Tree of Life diagram, not from col. I`;
  }

  // Path -> Hebrew letter.
  if (from === 'Path' && to === 'HebrewLetter') {
    return 'Crowley, 777, col. II (Hebrew names of Numbers and Letters)';
  }

  // Path -> Tarot trump. Thelemic revisions are handled separately below.
  if (from === 'Path' && to === 'Tarot') {
    return 'Crowley, 777, col. XIV (General Attributions of the Tarot)';
  }

  // Sephirah -> planetary sphere.
  if (from === 'Sephirah' && to === 'Planet') {
    return 'Crowley, 777, col. VI (The Heavens of Assiah)';
  }

  // Planet -> metal.
  if (type === 'RULES' && from === 'Planet' && to === 'Metal') {
    return 'Crowley, 777, col. LXXXI (Metals), Table III';
  }

  // Sephirah -> element.
  if (from === 'Sephirah' && to === 'Element') {
    return 'Crowley, 777, col. XI (The Elements, with their Planetary Rulers)';
  }

  return null;
}

let corrected = 0;
let skipped = 0;

for (const edge of [...graph.edges]) {
  // The two Thelemic revision edges get their own citation: the chapter was
  // wrong (I:57, not II:57), and the claim rests on Crowley's New Comment
  // rather than on the verse alone.
  if (edge.tradition === 'Thelemic') {
    const trump = edge.target.includes('star') ? 'the Star to Heh' : 'the Emperor to Tzaddi';
    gm.updateEdgeNotes(
      edge.source,
      edge.target,
      edge.relationship_type,
      `Liber AL vel Legis I:57 "but Tzaddi is not the Star"; Crowley's New Comment thereon reassigns ${trump}, against 777 col. XIV. Spelt out in full in The Book of Thoth`
    );
    corrected++;
    continue;
  }

  const next = citationFor(edge.source, edge.target, edge.relationship_type);
  if (!next) {
    skipped++;
    continue;
  }
  gm.updateEdgeNotes(edge.source, edge.target, edge.relationship_type, next);
  corrected++;
}

gm.save();

process.stdout.write(
  `Corrected ${corrected} citations, left ${skipped} untouched.\n` +
    `Distinct citation strings now: ${new Set(gm.getGraph().edges.map(e => e.notes)).size}\n`
);
