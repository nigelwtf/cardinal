import { useRef, useState, type DragEvent } from "react";

const carriesFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

/**
 * File drops anywhere on an element: its handlers, and whether a file is over it. Drags that carry
 * no file, such as text moved inside a textarea, are left to the browser.
 */
export function useFileDrop(onFile: (file: File) => void) {
  // Counts enters minus leaves. `relatedTarget` would be simpler, but Safari leaves it null when
  // the pointer crosses between children, which makes the highlight flicker.
  const depth = useRef(0);
  const [dragging, setDragging] = useState(false);

  const handlers = {
    onDragEnter: (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth.current += 1;
      setDragging(true);
    },
    onDragLeave: (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setDragging(false);
    },
    // Without this the browser opens a dropped file in the tab, replacing the app.
    onDragOver: (event: DragEvent) => {
      if (carriesFiles(event)) event.preventDefault();
    },
    onDrop: (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth.current = 0;
      setDragging(false);
      const file = event.dataTransfer.files[0];
      if (file) onFile(file);
    },
  };

  return { dragging, handlers };
}
