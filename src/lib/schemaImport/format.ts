import type { ImportSource } from "./ImportSource";

export type ImportFormat = "mermaid" | "sql" | "json";

export const IMPORT_FORMATS: ImportFormat[] = ["mermaid", "sql", "json"];

export const FORMAT_LABELS: Record<ImportFormat, string> = {
  mermaid: "Mermaid",
  sql: "SQL DDL",
  json: "Cardinal JSON",
};

const EXTENSION_FORMATS: Record<string, ImportFormat> = {
  ".mmd": "mermaid",
  ".mermaid": "mermaid",
  ".sql": "sql",
  ".json": "json",
};

export const ACCEPTED_EXTENSIONS = Object.keys(EXTENSION_FORMATS).join(",");

// Order matters: a JSON document can hold `CREATE TABLE` inside a string.
const CONTENT_SIGNATURES: [ImportFormat, RegExp][] = [
  ["json", /^\s*\{/],
  ["mermaid", /^\s*erDiagram\b/m],
  ["sql", /\bcreate\s+table\b/i],
];

export function detectFormat(source: ImportSource) {
  const fileName = source.origin === "file" ? source.fileName : "";
  const extension = fileName.toLowerCase().match(/\.[a-z]+$/)?.[0];
  const byExtension = extension ? EXTENSION_FORMATS[extension] : undefined;
  if (byExtension) return byExtension;
  return CONTENT_SIGNATURES.find(([, signature]) => signature.test(source.text))?.[0] ?? null;
}
