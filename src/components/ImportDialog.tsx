import { useState, type ClipboardEvent, type DragEvent } from "react";
import { useReactFlow } from "@xyflow/react";
import { toast } from "sonner";
import { ImportSourceCard } from "@/components/import/ImportSourceCard";
import { SchemaDropZone } from "@/components/import/SchemaDropZone";
import { SourceText } from "@/components/import/SourceText";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { detectFormat, type ImportFormat } from "@/lib/schemaImport/format";
import { importDiagram } from "@/lib/schemaImport/importDiagram";
import { describeSource, type ImportSource } from "@/lib/schemaImport/ImportSource";
import { useDiagram } from "@/store/useDiagram";

const carriesFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

export function ImportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const replaceDiagram = useDiagram((s) => s.replaceDiagram);
  const [source, setSource] = useState<ImportSource | null>(null);
  const [formatOverride, setFormatOverride] = useState<ImportFormat | null>(null);
  const [editing, setEditing] = useState(false);
  const { fitView } = useReactFlow();

  const format = formatOverride ?? (source && detectFormat(source));

  const load = (next: ImportSource) => {
    setSource(next);
    setFormatOverride(null);
    setEditing(next.origin === "paste");
  };

  const loadFile = async (file: File) =>
    load({ origin: "file", fileName: file.name, bytes: file.size, text: await file.text() });

  const pasteIntoEmpty = (event: ClipboardEvent) => {
    const text = event.clipboardData.getData("text");
    if (source || !text) return;
    event.preventDefault();
    load({ origin: "paste", text });
  };

  // The drop zone handles its own drops. This catches the rest, so a near miss or a drop onto a
  // loaded file replaces the source instead of the browser opening the file in the tab. Text
  // dragged inside the editor is left to the browser.
  const dropAnywhere = (event: DragEvent) => {
    if (event.defaultPrevented || !carriesFiles(event)) return;
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) void loadFile(file);
  };

  const handleImport = () => {
    if (!source || !format) return;
    const result = importDiagram(format, source.text);
    if (!result.ok) {
      toast.error("Import failed", { description: result.error });
      return;
    }
    replaceDiagram(result.diagram);
    onOpenChange(false);
    setSource(null);
    toast.success(result.summary);
    if (result.warning) toast.warning(result.warning.title, { description: result.warning.detail });
    setTimeout(() => fitView({ padding: 0.2, duration: 400 }), 50);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="grid-cols-[minmax(0,1fr)] sm:max-w-xl"
        onPaste={pasteIntoEmpty}
        onDragOver={(event) => carriesFiles(event) && event.preventDefault()}
        onDrop={dropAnywhere}
      >
        <DialogHeader>
          <DialogTitle>Import schema</DialogTitle>
          <DialogDescription>Mermaid, SQL DDL or Cardinal JSON.</DialogDescription>
        </DialogHeader>
        {source ? (
          <>
            <ImportSourceCard
              {...describeSource(source)}
              format={format}
              onFormatChange={setFormatOverride}
              onRemove={() => setSource(null)}
            />
            <SourceText
              text={source.text}
              editing={editing}
              onEdit={() => setEditing(true)}
              onChange={(text) => setSource({ ...source, text })}
            />
          </>
        ) : (
          <SchemaDropZone
            onFile={(file) => void loadFile(file)}
            onPasteText={() => load({ origin: "paste", text: "" })}
          />
        )}
        <DialogFooter className="sm:items-center">
          <span className="text-xs text-muted-foreground sm:mr-auto">
            Replaces the diagram on the canvas.
          </span>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleImport} disabled={!format || !source?.text.trim()}>
            Import
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
