// src/graph.ts
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { GraphSchema, NodeSchema } from './schema.js';
import type { Graph, Node, Edge } from './schema.js';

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
}
