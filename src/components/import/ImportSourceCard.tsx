import { ChevronDown, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FORMAT_LABELS, IMPORT_FORMATS, type ImportFormat } from "@/lib/schemaImport/format";
import { cn } from "@/lib/utils";

const isImportFormat = (value: string): value is ImportFormat =>
  IMPORT_FORMATS.some((format) => format === value);

export function ImportSourceCard({
  title,
  detail,
  format,
  onFormatChange,
  onRemove,
}: {
  title: string;
  detail: string;
  format: ImportFormat | null;
  onFormatChange: (format: ImportFormat) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-lg border bg-background px-2.5 py-2">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
        <FileText className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{detail}</div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            className={cn("rounded-full", !format && "text-muted-foreground")}
          >
            {format ? FORMAT_LABELS[format] : "Choose format"}
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuRadioGroup
            value={format ?? ""}
            onValueChange={(value) => isImportFormat(value) && onFormatChange(value)}
          >
            {IMPORT_FORMATS.map((option) => (
              <DropdownMenuRadioItem key={option} value={option}>
                {FORMAT_LABELS[option]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button size="sm" variant="ghost" onClick={onRemove}>
        Remove
      </Button>
    </div>
  );
}
