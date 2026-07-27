// src/validate-guide.ts
//
// Validates the guide corpus against the rules in
// docs/superpowers/specs/2026-07-27-comprehension-system-design.md §16.
//
// Returns a list of human-readable issues. Empty means the corpus ships.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const VERIFICATION_ORDER = ['unreviewed', 'locator_verified', 'claim_verified', 'quotation_verified'] as const;

const ATTENTION = ['highlight', 'dim', 'isolate', 'traverse', 'reset'];
const NOTATION = ['badge', 'annotate', 'group', 'lane'];
const RELATION = ['derive', 'interpret', 'forbid', 'predict'];
const ACTIONS = [...ATTENTION, ...NOTATION, ...RELATION];

/** Relation verbs whose endpoints must resolve to items, never containers. */
const ANCHORED = new Set(['derive', 'interpret', 'forbid', 'predict']);

/**
 * The one endpoint that need not resolve, legal only in `predict`. Prediction
 * is the single case where an unknown endpoint is the point rather than a
 * defect, and confining the token to one verb keeps every other arrow strict.
 */
const UNKNOWN = '?';

const LOCATOR_REQUIRED: Record<string, string[]> = {
  liber_777_column: ['column'],
  chapter_verse: ['chapter', 'verse'],
  named_heading: ['heading'],
};

/** Sentence count, tolerant of abbreviations being absent from this corpus. */
function sentenceCount(prose: string): number {
  return prose.trim().split(/[.!?]+(?:\s|$)/).filter(s => s.trim().length > 0).length;
}

export function validateGuide(guideDir: string, graphNodeIds: readonly string[]): string[] {
  const issues: string[] = [];
  const nodes = new Set(graphNodeIds);

  const sourcesPath = join(guideDir, 'sources.yaml');
  if (!existsSync(sourcesPath)) return [`Missing ${sourcesPath}`];

  const sources = (parse(readFileSync(sourcesPath, 'utf-8')) ?? []) as any[];
  const ceilings = new Map<string, string>();
  for (const s of sources) {
    if (!s?.source_id) { issues.push('Source entry with no source_id'); continue; }
    ceilings.set(s.source_id, s.max_verification ?? 'quotation_verified');
  }

  const threadsDir = join(guideDir, 'threads');
  if (!existsSync(threadsDir)) return issues;

  const seenThreadIds = new Set<string>();

  for (const file of readdirSync(threadsDir).filter(f => f.endsWith('.yaml'))) {
    const where = `threads/${file}`;
    let doc: any;
    try {
      doc = parse(readFileSync(join(threadsDir, file), 'utf-8'));
    } catch (err) {
      issues.push(`${where}: unparseable — ${(err as Error).message}`);
      continue;
    }
    if (!doc) { issues.push(`${where}: empty`); continue; }

    if (!doc.id) issues.push(`${where}: missing thread id`);
    else if (seenThreadIds.has(doc.id)) issues.push(`${where}: duplicate thread id "${doc.id}"`);
    else seenThreadIds.add(doc.id);

    // --- evidence ---
    const evidenceIds = new Set<string>();
    for (const ev of doc.evidence ?? []) {
      if (!ev?.id) { issues.push(`${where}: evidence with no id`); continue; }
      if (evidenceIds.has(ev.id)) issues.push(`${where}: duplicate evidence id "${ev.id}"`);
      evidenceIds.add(ev.id);

      if (!ceilings.has(ev.source)) {
        issues.push(`${where}: evidence "${ev.id}" cites unknown source "${ev.source}"`);
      } else {
        const ceiling = ceilings.get(ev.source)!;
        const claimed = ev.verification ?? 'unreviewed';
        if (VERIFICATION_ORDER.indexOf(claimed) > VERIFICATION_ORDER.indexOf(ceiling as any)) {
          issues.push(
            `${where}: evidence "${ev.id}" claims ${claimed} but source "${ev.source}" is capped at ${ceiling}`
          );
        }
      }

      const scheme = ev.locator?.scheme;
      const required = LOCATOR_REQUIRED[scheme];
      if (!scheme) issues.push(`${where}: evidence "${ev.id}" has no locator scheme`);
      else if (!required) issues.push(`${where}: evidence "${ev.id}" uses unknown locator scheme "${scheme}"`);
      else for (const key of required) {
        if (ev.locator[key] === undefined) {
          issues.push(`${where}: evidence "${ev.id}" scheme ${scheme} is missing "${key}"`);
        }
      }
    }

    for (const id of doc.touches ?? []) {
      if (!nodes.has(id)) issues.push(`${where}: touches unknown node "${id}"`);
    }

    // --- beats ---
    const seenBeatIds = new Set<string>();
    for (const beat of doc.beats ?? []) {
      const at = `${where} ${beat?.id ?? '(no id)'}`;

      if (!beat?.id) issues.push(`${at}: missing beat id`);
      else if (seenBeatIds.has(beat.id)) issues.push(`${at}: duplicate beat id`);
      else seenBeatIds.add(beat.id);

      if (!beat.prose) issues.push(`${at}: missing prose`);
      else {
        if (sentenceCount(beat.prose) > 3) issues.push(`${at}: prose exceeds three sentences`);
        if (/\[Needs Primary Source Verification\]/i.test(beat.prose)) {
          issues.push(`${at}: contains an unresolved verification marker`);
        }
      }

      for (const ref of beat.evidence ?? []) {
        if (!evidenceIds.has(ref)) issues.push(`${at}: references unknown evidence "${ref}"`);
        else {
          const ev = doc.evidence.find((e: any) => e.id === ref);
          if ((ev.verification ?? 'unreviewed') === 'unreviewed') {
            issues.push(`${at}: ships an unreviewed claim via "${ref}"`);
          }
        }
      }

      for (const link of beat.links ?? []) {
        for (const end of [link.from, link.to]) {
          if (!nodes.has(end)) issues.push(`${at}: link endpoint "${end}" is not a graph node`);
        }
        for (const ref of link.evidence ?? []) {
          if (!evidenceIds.has(ref)) issues.push(`${at}: link cites unknown evidence "${ref}"`);
        }
      }

      for (const action of beat.actions ?? []) {
        const verb = action?.action;
        if (!ACTIONS.includes(verb)) { issues.push(`${at}: unknown action "${verb}"`); continue; }

        // Arrows anchor to items, never containers. A lane or group reference
        // as an endpoint asserts that the whole position derives the target.
        if (ANCHORED.has(verb)) {
          for (const end of [action.from, action.to, action.a, action.b]) {
            if (end === undefined) continue;
            if (end === UNKNOWN) {
              if (verb !== 'predict') {
                issues.push(`${at}: ${verb} cannot take an unknown endpoint — only predict may`);
              }
              continue;
            }
            if (!nodes.has(end)) {
              issues.push(`${at}: ${verb} endpoint "${end}" must resolve to an item, not a container`);
            }
          }
          if (verb === 'predict' && beat.answer === undefined) {
            issues.push(`${at}: predict requires an answer block`);
          }
        } else {
          for (const id of action.ids ?? []) {
            if (!nodes.has(id)) issues.push(`${at}: action references unknown node "${id}"`);
          }
          if (action.node !== undefined && !nodes.has(action.node)) {
            issues.push(`${at}: action references unknown node "${action.node}"`);
          }
        }
      }
    }
  }

  return issues;
}
