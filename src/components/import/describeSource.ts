import type { ImportSource } from "@/lib/schemaImport/ImportSource";

function countLines(text: string) {
  if (!text) return 0;
  let lines = 1;
  for (let at = text.indexOf("\n"); at !== -1; at = text.indexOf("\n", at + 1)) lines++;
  return text.endsWith("\n") ? lines - 1 : lines;
}

const formatBytes = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024).toLocaleString()} KB`;

export function describeSource(source: ImportSource) {
  const lines = countLines(source.text);
  const lineCount = `${lines.toLocaleString()} ${lines === 1 ? "line" : "lines"}`;
  if (source.origin === "paste") return { title: "Pasted text", detail: lineCount };
  const bytes = new Blob([source.text]).size;
  return { title: source.fileName, detail: `${formatBytes(bytes)}, ${lineCount}` };
}
