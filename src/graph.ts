// src/graph.ts
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { GraphSchema } from './schema.js';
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
    const raw = JSON.parse(readFileSync(this.filePath, 'utf-8'));
    this.graph = GraphSchema.parse(raw);
  }

  save(): void {
    const validated = GraphSchema.parse(this.graph);
    writeFileSync(this.filePath, JSON.stringify(validated, null, 2), 'utf-8');
  }
}
