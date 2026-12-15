import type { ImportSource } from "./ImportSource";

export type ImportFormat = "mermaid" | "sql" | "json";

export const IMPORT_FORMATS: ImportFormat[] = ["mermaid", "sql", "json"];

export const isImportFormat = (value: string): value is ImportFormat =>
  IMPORT_FORMATS.some((format) => format === value);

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

const EXTENSIONS = Object.keys(EXTENSION_FORMATS);

const spokenList = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(", ")} or ${items.at(-1)}` : items.join("");

/** For a file input's `accept`. */
export const ACCEPTED_EXTENSIONS = EXTENSIONS.join(",");

/** ".mmd, .mermaid, .sql or .json" */
export const EXTENSION_NAMES = spokenList(EXTENSIONS);

/** "Mermaid, SQL DDL or Cardinal JSON" */
export const FORMAT_NAMES = spokenList(IMPORT_FORMATS.map((format) => FORMAT_LABELS[format]));

// Order matters: a JSON document can hold `CREATE TABLE` inside a string. Mermaid must open with
// `erDiagram`, after optional frontmatter and `%%` comments, so a SQL comment mentioning it
// doesn't count.
const CONTENT_SIGNATURES: [ImportFormat, RegExp][] = [
  ["json", /^\s*\{/],
  ["mermaid", /^\s*(?:---[\s\S]*?---\s*)?(?:%%[^\n]*\s*)*erDiagram\b/],
  ["sql", /\bcreate\s+table\b/i],
];

export function detectFormat(source: ImportSource) {
  const fileName = source.origin === "file" ? source.fileName : "";
  const extension = fileName.toLowerCase().match(/\.[a-z]+$/)?.[0];
  const byExtension = extension ? EXTENSION_FORMATS[extension] : undefined;
  if (byExtension) return byExtension;
  return CONTENT_SIGNATURES.find(([, signature]) => signature.test(source.text))?.[0] ?? null;
}
