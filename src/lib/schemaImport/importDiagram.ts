import { newId } from "@/lib/id";
import { autoLayout } from "@/lib/layout";
import { parseMermaid } from "@/lib/mermaid/parse";
import { normalizeDiagram } from "@/lib/normalize";
import { parseSql } from "@/lib/sql/import";
import type { Diagram, Relationship, Table } from "@/lib/types";
import type { ImportFormat } from "./format";
import { parseDiagramJson } from "./parseDiagramJson";

export type ImportResult =
  | { ok: true; diagram: Diagram; summary: string; warning?: { title: string; detail: string } }
  | { ok: false; error: string };

function fromJson(text: string): ImportResult {
  const parsed = parseDiagramJson(text);
  if (!parsed.ok) return parsed;
  return { ok: true, diagram: normalizeDiagram(parsed.diagram), summary: "Imported document" };
}

const importedTables = (count: number) => `Imported ${count} ${count === 1 ? "table" : "tables"}`;

function laidOut(name: string, tables: Table[], relationships: Relationship[]) {
  const now = Date.now();
  return autoLayout({
    id: newId("dgm"),
    name,
    tables,
    relationships,
    shapes: [],
    createdAt: now,
    updatedAt: now,
  });
}

function fromSql(text: string): ImportResult {
  const { tables, relationships, warnings } = parseSql(text);
  if (!tables.length) return { ok: false, error: "No CREATE TABLE statements found" };
  return {
    ok: true,
    diagram: laidOut("Imported from SQL", tables, relationships),
    summary: importedTables(tables.length),
    warning: warnings.length
      ? { title: `${warnings.length} statement(s) skipped`, detail: warnings[0] }
      : undefined,
  };
}

function fromMermaid(text: string): ImportResult {
  const { tables, relationships, errors } = parseMermaid(text);
  if (!tables.length) return { ok: false, error: "No entities found in that Mermaid source" };
  return {
    ok: true,
    diagram: laidOut("Imported from Mermaid", tables, relationships),
    summary: importedTables(tables.length),
    warning: errors.length
      ? { title: `${errors.length} line(s) could not be parsed`, detail: errors[0].message }
      : undefined,
  };
}

const IMPORTERS: Record<ImportFormat, (text: string) => ImportResult> = {
  mermaid: fromMermaid,
  sql: fromSql,
  json: fromJson,
};

export function importDiagram(format: ImportFormat, text: string): ImportResult {
  try {
    return IMPORTERS[format](text);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
