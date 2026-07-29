// tests/corpus.test.ts
//
// Assertions against the real seeded corpus, not a fixture.
//
// These guard the shape of a specific historical defect: attributions that belong to a planet's
// *path* were keyed to the planet's *sphere*. The Tree draws the row axis only, so a column error
// of this kind is invisible in the app and has to be caught here.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const graph = JSON.parse(
  readFileSync(join(here, '..', 'data', 'graph.json'), 'utf8')
) as { nodes: Array<Record<string, any>>; edges: Array<Record<string, any>> };

const rowOf = (archetypeId?: string): number | null => {
  const m = /^archetype-(\d+)-/.exec(archetypeId ?? '');
  return m ? Number(m[1]) : null;
};

// Crowley, 777, col. LXXXI (Metals). Identical in both editions on disk:
//   1909 — sources/777-1909-liber777.txt:2441-2447
//   1955 — sources/777-revised-1955.txt:1770-1776
// The column is keyed to the seven Double letters, NOT to Sephiroth 3-9.
const METAL_ROWS: Record<string, number> = {
  Quicksilver: 12, // Beth   — Mercury
  Silver: 13,      // Gimel  — Moon
  Copper: 14,      // Daleth — Venus
  Tin: 21,         // Kaph   — Jupiter
  Iron: 27,        // Peh    — Mars
  Gold: 30,        // Resh   — Sun
  Lead: 32,        // Tau    — Saturn
};

const metals = graph.nodes.filter((n) => n.category === 'Metal');

describe('col. LXXXI — the metals are keyed to the Double-letter paths', () => {
  it('seeds all seven metals', () => {
    expect(metals.map((m) => m.label).sort()).toEqual(Object.keys(METAL_ROWS).sort());
  });

  it.each(Object.entries(METAL_ROWS))('%s sits at row %i', (label, row) => {
    const node = metals.find((m) => m.label === label);
    expect(node, `${label} is missing from the corpus`).toBeDefined();
    expect(rowOf(node!.archetype_id)).toBe(row);
  });

  // The defect itself: every metal had been keyed to its planet's Sephirah.
  it('no metal is keyed to a Sephirah row', () => {
    const misfiled = metals
      .map((m) => ({ label: m.label, row: rowOf(m.archetype_id) }))
      .filter(({ row }) => row !== null && row >= 1 && row <= 10);

    expect(misfiled, 'a metal is keyed to a sphere instead of a path').toEqual([]);
  });

  it('every metal citation names the row it was keyed to', () => {
    const metalIds = new Set(metals.map((m) => m.id));
    const metalEdges = graph.edges.filter(
      (e) => metalIds.has(e.target) || metalIds.has(e.source)
    );

    expect(metalEdges.length).toBe(7);
    for (const e of metalEdges) {
      expect(e.notes, `edge ${e.source} -> ${e.target} has no row in its citation`).toMatch(
        /col\. LXXXI \(Metals\), row \d+/
      );
    }
  });
});

describe('I Ching — structure only, and structurally exact', () => {
  const hexagrams = graph.nodes.filter((n) => n.category === 'Hexagram');
  const edgesOfType = (t: string) => graph.edges.filter((e) => e.relationship_type === t);
  const byLabel = (id: string) => graph.nodes.find((n) => n.id === id)!.label as string;

  it('seeds all 64 six-bit hexagrams, no more and no fewer', () => {
    expect(hexagrams).toHaveLength(64);
    const labels = new Set(hexagrams.map((h) => h.label));
    for (let i = 0; i < 64; i++) expect(labels.has(i.toString(2).padStart(6, '0'))).toBe(true);
  });

  it('has 32 complement pairs — no hexagram is its own complement', () => {
    expect(edgesOfType('COMPLEMENT_OF')).toHaveLength(32);
  });

  it('has 28 inversion pairs — the 8 palindromes are fixed points', () => {
    expect(edgesOfType('INVERSE_OF')).toHaveLength(28);
    const palindromes = hexagrams.filter((h) => [...h.label].reverse().join('') === h.label);
    expect(palindromes).toHaveLength(8);
    expect(28 * 2 + 8).toBe(64); // the orbits account for every hexagram
  });

  it('both involutions are bidirectional', () => {
    for (const e of [...edgesOfType('COMPLEMENT_OF'), ...edgesOfType('INVERSE_OF')]) {
      expect(e.bidirectional).toBe(true);
    }
  });

  // Single moving line. This is the operation 777 has no equivalent of, and the reason the
  // I Ching can express "this becomes that" while the Tree cannot.
  it('line-change is exactly the 6-cube: 192 edges, every hexagram with 6 neighbours', () => {
    const lc = edgesOfType('LINE_CHANGE');
    expect(lc).toHaveLength(192);
    expect((192 * 2) / 64).toBe(6);

    const degree: Record<string, number> = {};
    for (const e of lc) {
      degree[e.source] = (degree[e.source] ?? 0) + 1;
      degree[e.target] = (degree[e.target] ?? 0) + 1;
    }
    expect(Object.keys(degree)).toHaveLength(64);
    expect(Object.values(degree).every((d) => d === 6)).toBe(true);
  });

  it('every line-change edge joins hexagrams differing in exactly one line', () => {
    for (const e of edgesOfType('LINE_CHANGE')) {
      const a = byLabel(e.source);
      const b = byLabel(e.target);
      const differing = [...a].filter((c, i) => c !== b[i]).length;
      expect(differing, `${a} -> ${b} differs in ${differing} lines`).toBe(1);
    }
  });

  // The whole point of seeding this tradition is that it is INDEPENDENT. The moment a hexagram
  // acquires a citation, it has stopped being derivable-from-definition and needs a source.
  it('carries no attributional claim — structure needs no edition', () => {
    const ids = new Set(hexagrams.map((h) => h.id));
    const cited = graph.edges.filter(
      (e) => (ids.has(e.source) || ids.has(e.target)) && /Crowley|777|col\./.test(e.notes ?? '')
    );
    expect(cited, 'a hexagram edge cites 777 — that needs its own source, see gap G-2').toEqual([]);
  });
});

describe('col. X — the Mystic Numbers are the triangular numbers', () => {
  // n(n+1)/2 regenerates the whole column. Guards the one fully-derived column
  // against a hand-edit that would break the rule.
  it('every entry is the nth triangular number', () => {
    const byId = Object.fromEntries(graph.nodes.map((n) => [n.id, n]));
    const wrong: string[] = [];

    for (const e of graph.edges) {
      if (!/col\. X \(/.test(e.notes ?? '')) continue;
      const src = byId[e.source];
      const tgt = byId[e.target];
      const row = rowOf(src?.archetype_id) ?? rowOf(tgt?.archetype_id);
      const value = src?.category === 'Number' ? src.label : tgt?.label;
      if (row === null) continue;
      const expected = String((row * (row + 1)) / 2);
      if (value !== expected) wrong.push(`row ${row}: got ${value}, expected ${expected}`);
    }

    expect(wrong).toEqual([]);
  });
});
