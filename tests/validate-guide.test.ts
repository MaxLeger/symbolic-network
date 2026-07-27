import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { validateGuide } from '../src/validate-guide.js';

const NODES = ['chesed-qabalah', 'planet-jupiter', 'letter-kaph', 'metal-tin'];

const SOURCES = `
- source_id: src.test
  work_id: work.test
  title: Test Edition
  max_verification: claim_verified
  canonical_locator_scheme: liber_777_column
`;

function thread(beats: string): string {
  return `
id: thread.test
title: Test
mechanism: A test mechanism.
touches: [chesed-qabalah]
evidence:
  - id: ev.ok
    source: src.test
    locator: {scheme: liber_777_column, column: VI, key_scale: 4}
    verification: claim_verified
beats:
${beats}
`;
}

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'guide-test-'));
  mkdirSync(join(dir, 'threads'), { recursive: true });
  writeFileSync(join(dir, 'sources.yaml'), SOURCES);
});

afterEach(() => rmSync(dir, { recursive: true, force: true }));

function write(beats: string) {
  writeFileSync(join(dir, 'threads', 't.yaml'), thread(beats));
}

describe('validateGuide', () => {
  it('accepts a well-formed thread', () => {
    write(`  - id: beat.1
    prose: Position 4 holds the sphere of Jupiter.
    view: row
    evidence: [ev.ok]`);
    expect(validateGuide(dir, NODES)).toEqual([]);
  });

  it('rejects a node reference that is not in the graph', () => {
    write(`  - id: beat.1
    prose: A beat.
    view: row
    actions:
      - {action: highlight, ids: [no-such-node]}`);
    const issues = validateGuide(dir, NODES);
    expect(issues.some(i => i.includes('no-such-node'))).toBe(true);
  });

  it('rejects prose longer than three sentences', () => {
    write(`  - id: beat.1
    prose: One. Two. Three. Four.
    view: row`);
    const issues = validateGuide(dir, NODES);
    expect(issues.some(i => i.includes('three sentences'))).toBe(true);
  });

  it('rejects evidence claiming more than its source allows', () => {
    writeFileSync(join(dir, 'threads', 't.yaml'), `
id: thread.test
title: Test
mechanism: m
evidence:
  - id: ev.over
    source: src.test
    locator: {scheme: liber_777_column, column: VI}
    verification: quotation_verified
beats:
  - id: beat.1
    prose: A beat.
    view: row
`);
    const issues = validateGuide(dir, NODES);
    expect(issues.some(i => i.includes('quotation_verified') && i.includes('claim_verified'))).toBe(true);
  });

  it('rejects an arrow anchored to a lane rather than an item', () => {
    write(`  - id: beat.1
    prose: A beat.
    view: chain
    actions:
      - {action: derive, from: lane.4, to: metal-tin, label: "x"}`);
    const issues = validateGuide(dir, NODES);
    expect(issues.some(i => i.includes('lane.4'))).toBe(true);
  });

  it('allows an unknown endpoint in predict, which is what prediction means', () => {
    write(`  - id: beat.1
    prose: Which position is assigned the metal?
    view: chain
    actions:
      - {action: predict, from: letter-kaph, to: "?", label: "is assigned the metal"}
    answer: {row: 21, item: metal-tin}`);
    expect(validateGuide(dir, NODES)).toEqual([]);
  });

  it('rejects an unknown endpoint in derive, where nothing is being asked', () => {
    write(`  - id: beat.1
    prose: A beat.
    view: chain
    actions:
      - {action: derive, from: letter-kaph, to: "?", label: "x"}`);
    const issues = validateGuide(dir, NODES);
    expect(issues.some(i => i.includes('derive'))).toBe(true);
  });

  it('rejects a predict beat with no answer', () => {
    write(`  - id: beat.1
    prose: Which metal?
    view: chain
    actions:
      - {action: predict, from: letter-kaph, to: "?", label: "x"}`);
    const issues = validateGuide(dir, NODES);
    expect(issues.some(i => i.includes('answer'))).toBe(true);
  });

  it('rejects an unreviewed shipping claim', () => {
    writeFileSync(join(dir, 'threads', 't.yaml'), `
id: thread.test
title: Test
mechanism: m
evidence:
  - id: ev.raw
    source: src.test
    locator: {scheme: liber_777_column, column: VI}
    verification: unreviewed
beats:
  - id: beat.1
    prose: A beat.
    view: row
    evidence: [ev.raw]
`);
    const issues = validateGuide(dir, NODES);
    expect(issues.some(i => i.includes('unreviewed'))).toBe(true);
  });
});
