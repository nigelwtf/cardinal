import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FORMAT_NAMES } from "@/lib/schemaImport/format";

const PREVIEW_LINES = 8;
// A minified file is one huge line; the preview only needs enough to recognise it.
const PREVIEW_LINE_LENGTH = 300;

const firstLines = (text: string) =>
  text
    .split("\n", PREVIEW_LINES)
    .map((line) => line.replace(/\r$/, "").slice(0, PREVIEW_LINE_LENGTH))
    .join("\n");

export function SourceText({
  text,
  editing,
  onEdit,
  onChange,
}: {
  text: string;
  editing: boolean;
  onEdit: () => void;
  onChange: (text: string) => void;
}) {
  if (editing)
    return (
      <Textarea
        autoFocus
        value={text}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        wrap="off"
        aria-label="Schema source"
        placeholder={`Paste ${FORMAT_NAMES}`}
        className="h-56 resize-none field-sizing-fixed font-mono md:text-xs"
      />
    );

  return (
    <div className="grid gap-1.5">
      <div className="flex items-center text-xs text-muted-foreground">
        <span className="flex-1">First lines</span>
        <Button size="xs" variant="link" className="h-auto px-0" onClick={onEdit}>
          Edit text
        </Button>
      </div>
      <pre className="max-h-48 overflow-auto rounded-lg border bg-muted/30 px-2.5 py-2 font-mono text-xs leading-relaxed text-muted-foreground">
        {firstLines(text)}
      </pre>
    </div>
  );
}
