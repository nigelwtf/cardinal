export type ImportSource =
  | { origin: "file"; fileName: string; bytes: number; text: string }
  | { origin: "paste"; text: string };

const countLines = (text: string) => (text ? text.split("\n").length : 0);

const formatBytes = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024).toLocaleString()} KB`;

export function describeSource(source: ImportSource) {
  const lines = `${countLines(source.text).toLocaleString()} lines`;
  return source.origin === "file"
    ? { title: source.fileName, detail: `${formatBytes(source.bytes)}, ${lines}` }
    : { title: "Pasted text", detail: lines };
}
