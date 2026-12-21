import { newId } from "@/lib/id";
import type { StoredDiagram } from "@/lib/normalize";
import type { Relationship, Shape, Table } from "@/lib/types";

type Fields = Record<string, unknown>;

const isRecord = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === "string";

const isPoint = (value: unknown) =>
  isRecord(value) && typeof value.x === "number" && typeof value.y === "number";

// These check what the canvas reads to place and draw an item. Optional fields are trusted, as
// they are for documents loaded from IndexedDB.
const isTable = (value: unknown): value is Table =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.name) &&
  isPoint(value.position) &&
  Array.isArray(value.columns) &&
  value.columns.every((column) => isRecord(column) && isString(column.id) && isString(column.name));

const isRelationship = (value: unknown): value is Relationship =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.sourceTableId) &&
  isString(value.targetTableId);

const isShape = (value: unknown): value is Shape => isRecord(value) && isString(value.kind);

function checkList<T>(
  label: string,
  itemName: string,
  value: unknown,
  isItem: (item: unknown) => item is T,
  problems: string[],
): T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    problems.push(`\`${label}\` is not an array`);
    return [];
  }
  const bad = value.findIndex((item) => !isItem(item));
  if (bad !== -1) problems.push(`\`${label}[${bad}]\` is not a valid ${itemName}`);
  return value.filter(isItem);
}

export function parseDiagramJson(
  text: string,
): { ok: true; diagram: StoredDiagram } | { ok: false; error: string } {
  const parsed: unknown = JSON.parse(text);
  if (!isRecord(parsed)) return { ok: false, error: "Expected a JSON object" };
  const problems: string[] = [];
  if (parsed.tables === undefined) problems.push("Missing a `tables` array");
  const tables = checkList("tables", "table", parsed.tables, isTable, problems);
  const relationships = checkList("relationships", "relationship", parsed.relationships, isRelationship, problems);
  const shapes = checkList("shapes", "shape", parsed.shapes, isShape, problems);
  if (problems.length) return { ok: false, error: problems.join("; ") };
  const now = Date.now();
  const diagram = {
    id: isString(parsed.id) ? parsed.id : newId("dgm"),
    name: isString(parsed.name) ? parsed.name : "Imported schema",
    tables,
    relationships,
    shapes,
    createdAt: typeof parsed.createdAt === "number" ? parsed.createdAt : now,
    updatedAt: now,
  };
  return { ok: true, diagram };
}
