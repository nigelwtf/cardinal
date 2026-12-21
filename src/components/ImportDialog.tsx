import { useMemo, useRef, useState, type ClipboardEvent } from "react";
import { useReactFlow } from "@xyflow/react";
import { toast } from "sonner";
import { describeSource } from "@/components/import/describeSource";
import { ImportSourceCard } from "@/components/import/ImportSourceCard";
import { SchemaDropZone } from "@/components/import/SchemaDropZone";
import { SourceText } from "@/components/import/SourceText";
import { useFileDrop } from "@/components/import/useFileDrop";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { detectFormat, FORMAT_NAMES, type ImportFormat } from "@/lib/schemaImport/format";
import { importDiagram } from "@/lib/schemaImport/importDiagram";
import type { ImportSource } from "@/lib/schemaImport/ImportSource";
import { readImportFile } from "@/lib/schemaImport/readImportFile";
import { useDiagram } from "@/store/useDiagram";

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
  const latestRead = useRef(0);
  const { fitView } = useReactFlow();

  const detectedFormat = useMemo(() => (source ? detectFormat(source) : null), [source]);
  const format = formatOverride ?? detectedFormat;
  const description = useMemo(() => (source ? describeSource(source) : null), [source]);

  const show = (next: ImportSource | null) => {
    latestRead.current += 1;
    setSource(next);
    setFormatOverride(null);
    setEditing(next?.origin === "paste");
  };

  // Reads finish out of order when files are dropped in quick succession; only the last one shows.
  const loadFile = async (file: File) => {
    const read = ++latestRead.current;
    const result = await readImportFile(file);
    if (read !== latestRead.current) return;
    if (result.ok) show(result.source);
    else toast.error(result.error);
  };

  // A drop anywhere on the dialog loads the file, replacing any loaded source.
  const fileDrop = useFileDrop((file) => void loadFile(file));

  const pasteIntoEmpty = (event: ClipboardEvent) => {
    const text = event.clipboardData.getData("text");
    if (source || !text) return;
    event.preventDefault();
    show({ origin: "paste", text });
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
    show(null);
    toast.success(result.summary);
    if (result.warning) toast.warning(result.warning.title, { description: result.warning.detail });
    setTimeout(() => fitView({ padding: 0.2, duration: 400 }), 50);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="grid-cols-[minmax(0,1fr)] sm:max-w-xl"
        onPaste={pasteIntoEmpty}
        {...fileDrop.handlers}
      >
        <DialogHeader>
          <DialogTitle>Import schema</DialogTitle>
          <DialogDescription>{FORMAT_NAMES}.</DialogDescription>
        </DialogHeader>
        {source && description ? (
          <>
            <ImportSourceCard
              {...description}
              format={format}
              onFormatChange={setFormatOverride}
              onRemove={() => show(null)}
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
            dragging={fileDrop.dragging}
            onFile={(file) => void loadFile(file)}
            onPasteText={() => show({ origin: "paste", text: "" })}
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
