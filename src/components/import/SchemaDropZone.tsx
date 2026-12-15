import { useRef, useState, type DragEvent } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { ACCEPTED_EXTENSIONS } from "@/lib/schemaImport/format";
import { cn } from "@/lib/utils";

export function SchemaDropZone({
  onFile,
  onPasteText,
}: {
  onFile: (file: File) => void;
  onPasteText: () => void;
}) {
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onFile(file);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={drop}
      className={cn(
        "flex flex-col items-center gap-3 rounded-xl border-[1.5px] border-dashed px-4 py-8 text-center transition-colors",
        dragging ? "border-primary bg-primary/5" : "border-border",
      )}
    >
      <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
        <Upload className="size-4" />
      </div>
      <div>
        <p className="text-sm font-medium">
          {dragging ? "Drop to load the file" : "Drop a schema file here"}
        </p>
        <p className="text-xs text-muted-foreground">.mmd, .sql or .json</p>
      </div>
      <div className={cn("flex items-center gap-2", dragging && "invisible")}>
        <Button size="sm" variant="outline" onClick={() => input.current?.click()}>
          Choose file
        </Button>
        <Button size="sm" variant="ghost" onClick={onPasteText}>
          Paste text
        </Button>
        <span className="text-xs text-muted-foreground">
          or press <Kbd>⌘V</Kbd>
        </span>
      </div>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}
