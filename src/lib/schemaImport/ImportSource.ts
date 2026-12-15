export type ImportSource =
  | { origin: "file"; fileName: string; text: string }
  | { origin: "paste"; text: string };
