// src/graph.ts
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { GraphSchema, NodeSchema, EdgeSchema } from './schema.js';
import type { Graph, Node, Edge, Relationship } from './schema.js';

export class GraphManager {
  private filePath: string;
  private graph: Graph = { nodes: [], edges: [] };

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  load(): void {
    if (!existsSync(this.filePath)) {
      this.graph = { nodes: [], edges: [] };
      return;
    }
    const rawText = readFileSync(this.filePath, 'utf-8');
    try {
      const raw = JSON.parse(rawText);
      this.graph = GraphSchema.parse(raw);
    } catch (err) {
      throw new Error(`Failed to parse graph file at "${this.filePath}": ${(err as Error).message}`);
    }
  }

  save(): void {
    const validated = GraphSchema.parse(this.graph);
    writeFileSync(this.filePath, JSON.stringify(validated, null, 2), 'utf-8');
  }

  getGraph(): Graph {
    return this.graph;
  }

  getNode(id: string): Node | undefined {
    return this.graph.nodes.find(n => n.id === id);
  }

  addNode(node: Node): void {
    const validated = NodeSchema.parse(node);
    if (this.getNode(validated.id)) {
      throw new Error(`Node "${validated.id}" already exists`);
    }
    this.graph.nodes.push(validated);
  }

  addEdge(edge: Edge): void {
    const validated = EdgeSchema.parse(edge);
    if (!this.getNode(validated.source)) {
      throw new Error(`Node "${validated.source}" not found`);
    }
    if (!this.getNode(validated.target)) {
      throw new Error(`Node "${validated.target}" not found`);
    }
    // A pair may hold several relationships (Jupiter RULES tin and CORRESPONDS_TO
    // tin are distinct claims), so identity is the source/target/type triple.
    // The reverse of a symmetric relation is not caught here — the schema marks
    // symmetry per edge, not per relationship type.
    const duplicate = this.graph.edges.some(
      e =>
        e.source === validated.source &&
        e.target === validated.target &&
        e.relationship_type === validated.relationship_type
    );
    if (duplicate) {
      throw new Error(
        `Edge "${validated.source} --[${validated.relationship_type}]--> ${validated.target}" already exists`
      );
    }
    this.graph.edges.push(validated);
  }

  // Rewrites the citation on one edge, identified by the same triple addEdge
  // treats as unique. Notes are the only mutable field: an edge's endpoints and
  // relationship are claims about the system, but its citation is a claim about
  // a book, and those get corrected when the book is actually consulted.
  updateEdgeNotes(source: string, target: string, relationshipType: Relationship, notes: string): void {
    const edge = this.graph.edges.find(
      e => e.source === source && e.target === target && e.relationship_type === relationshipType
    );
    if (!edge) {
      throw new Error(`No edge "${source} --[${relationshipType}]--> ${target}" to update`);
    }
    edge.notes = notes;
  }

  // Every archetype a node belongs to, derived from the graph rather than
  // stored on the node.
  //
  // The 32 anchors — the ten Sephiroth and the twenty-two Paths — declare an
  // archetype in `archetype_id`. Everything else belongs to whichever anchors
  // it can reach, found by breadth-first search and stopping at the first
  // distance where any anchor is found.
  //
  // Deriving rather than storing is what makes multi-slot work. A single
  // `archetype_id` field assumes one node sits in one slot, which holds for a
  // metal and fails for a god: Jupiter stands at both Kether and Chesed, Zeus
  // at both Kether and Yesod. The edges already record that, so the field was
  // duplicating information the graph had and could not express the cases the
  // graph handles perfectly well.
  archetypesOf(id: string): string[] {
    const start = this.getNode(id);
    if (!start) return [];
    if (start.archetype_id) return [start.archetype_id];

    const isAnchor = (node: Node) =>
      node.archetype_id !== undefined &&
      (node.category === 'Sephirah' || node.category === 'Path');

    let frontier = [id];
    const visited = new Set([id]);

    while (frontier.length > 0) {
      const found = new Set<string>();
      const next: string[] = [];

      for (const current of frontier) {
        for (const { node } of this.getNeighbors(current)) {
          if (visited.has(node.id)) continue;
          visited.add(node.id);
          if (isAnchor(node)) found.add(node.archetype_id!);
          else next.push(node.id);
        }
      }

      // Stop at the first distance that reaches any anchor, so a node is not
      // credited with every archetype in the graph.
      if (found.size > 0) return [...found].sort();
      frontier = next;
    }
    return [];
  }

  // Records a further attestation of an edge that already exists.
  //
  // The same correspondence is often printed in more than one column — Kether
  // is "White brilliance" in both the Queen and Emperor scales. That is one
  // relationship attested twice, not two relationships, so it stays one edge
  // and gains a citation. Without this the duplicate guard silently discards
  // the second attestation, since edge identity is source/target/type and the
  // column lives only in the notes.
  //
  // Idempotent: re-running a seeder cannot pile up repeated citations.
  addCitation(source: string, target: string, relationshipType: Relationship, citation: string): void {
    const edge = this.graph.edges.find(
      e => e.source === source && e.target === target && e.relationship_type === relationshipType
    );
    if (!edge) {
      throw new Error(`No edge "${source} --[${relationshipType}]--> ${target}" to cite`);
    }
    if (edge.notes?.includes(citation)) return;
    edge.notes = edge.notes ? `${edge.notes}; also ${citation}` : citation;
  }

  // Returns every node adjacent to `id`, following edges in both directions.
  // Edges are returned unmodified, so callers can compare `edge.source === id`
  // to tell an outbound correspondence from an inbound one and label it with
  // `inverse_label`. `bidirectional` is a claim about the relation's symmetry
  // (CORRESPONDS_TO is mutual, RULES is not) — it does not gate traversal.
  getNeighbors(id: string): { node: Node; edge: Edge }[] {
    const result: { node: Node; edge: Edge }[] = [];
    for (const edge of this.graph.edges) {
      if (edge.source === id) {
        const node = this.getNode(edge.target);
        if (node) result.push({ node, edge });
      } else if (edge.target === id) {
        const node = this.getNode(edge.source);
        if (node) result.push({ node, edge });
      }
    }
    return result;
  }
}
