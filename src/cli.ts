import { GraphManager } from './graph.js';
import { NodeSchema, EdgeSchema, CategoryEnum, TraditionEnum, RelationshipEnum } from './schema.js';

const GRAPH_PATH = 'data/graph.json';

// Parse --key value flags from an args array.
// Boolean flags (no following value, or followed by another --flag) are set to true.
function parseFlags(args: string[]): Record<string, string | boolean> {
  const result: Record<string, string | boolean> = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next === undefined || next.startsWith('--')) {
        result[key] = true;
      } else {
        result[key] = next;
        i++;
      }
    }
  }
  return result;
}

function die(msg: string): never {
  process.stderr.write(`Error: ${msg}\n`);
  process.exit(1);
}

const [, , command, ...rest] = process.argv;
const flags = parseFlags(rest);

const gm = new GraphManager(GRAPH_PATH);

try {
  gm.load();

  if (command === 'add-node') {
    const { id, label, category, tradition, description, archetype_id, metadata } = flags;

    if (!id || id === true || !label || label === true || !category || category === true || !tradition || tradition === true) {
      die('--id, --label, --category, --tradition are required and must have values');
    }

    if (!CategoryEnum.options.includes(category as never)) {
      die(`invalid value "${category}" for --category. Must be one of: ${CategoryEnum.options.join(', ')}`);
    }
    if (!TraditionEnum.options.includes(tradition as never)) {
      die(`invalid value "${tradition}" for --tradition. Must be one of: ${TraditionEnum.options.join(', ')}`);
    }

    const nodeData: Record<string, unknown> = { id, label, category, tradition };
    if (description && description !== true) nodeData.description = description;
    if (archetype_id && archetype_id !== true) nodeData.archetype_id = archetype_id;
    if (metadata && metadata !== true) {
      try {
        nodeData.metadata = JSON.parse(metadata as string);
      } catch {
        die('--metadata must be valid JSON (e.g. \'{"number":4}\')');
      }
    }

    const node = NodeSchema.parse(nodeData);
    gm.addNode(node);
    gm.save();
    process.stdout.write(`Added node: ${node.label} (${node.id})\n`);

  } else if (command === 'add-edge') {
    const { source, target, type, weight, inverse, bidirectional, tradition, notes } = flags;

    if (!source || source === true || !target || target === true || !type || type === true || weight === undefined || weight === true) {
      die('--source, --target, --type, --weight are required and must have values');
    }

    if (!RelationshipEnum.options.includes(type as never)) {
      die(`invalid value "${type}" for --type. Must be one of: ${RelationshipEnum.options.join(', ')}`);
    }

    const weightNum = parseFloat(weight as string);
    if (isNaN(weightNum) || weightNum < 0 || weightNum > 1) {
      die('--weight must be a number between 0 and 1');
    }

    if (tradition && tradition !== true && !TraditionEnum.options.includes(tradition as never)) {
      die(`invalid value "${tradition}" for --tradition. Must be one of: ${TraditionEnum.options.join(', ')}`);
    }

    const edgeData: Record<string, unknown> = {
      source,
      target,
      relationship_type: type,
      weight: weightNum,
    };
    if (inverse && inverse !== true) edgeData.inverse_label = inverse;
    if (bidirectional === true) edgeData.bidirectional = true;
    if (tradition && tradition !== true) edgeData.tradition = tradition;
    if (notes && notes !== true) edgeData.notes = notes;

    const edge = EdgeSchema.parse(edgeData);
    gm.addEdge(edge);
    gm.save();
    process.stdout.write(`Added edge: ${String(source)} --[${String(type)}]--> ${String(target)}\n`);

  } else {
    die(`unknown command "${command}". Available: add-node, add-edge`);
  }

} catch (err) {
  if (err instanceof Error) {
    die(err.message);
  }
  die('unexpected error');
}
