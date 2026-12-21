import type { ImportSource } from "./ImportSource";

// Schema dumps run to a few MB. Anything far past that is almost certainly the wrong file, and
// reading it as text would stall the tab.
const MAX_FILE_MB = 20;

export async function readImportFile(
  file: File,
): Promise<{ ok: true; source: ImportSource } | { ok: false; error: string }> {
  if (file.size > MAX_FILE_MB * 1024 * 1024)
    return { ok: false, error: `${file.name} is over the ${MAX_FILE_MB} MB import limit` };
  try {
    return { ok: true, source: { origin: "file", fileName: file.name, text: await file.text() } };
  } catch {
    return { ok: false, error: `Could not read ${file.name}` };
  }
}
