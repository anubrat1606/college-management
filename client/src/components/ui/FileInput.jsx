import { useRef } from "react";
import { Paperclip, X } from "lucide-react";

// Styled file picker with selected-file chip. `file` is a File | null.
export default function FileInput({ file, onFile, accept, label = "Attach a file", hint }) {
  const ref = useRef(null);
  return (
    <div className="space-y-1.5">
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0] || null)}
      />
      {file ? (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm">
          <Paperclip size={15} className="shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <span className="shrink-0 text-xs text-muted-fg tabular">{(file.size / 1024).toFixed(0)} KB</span>
          <button type="button" onClick={() => onFile(null)} className="text-muted-fg hover:text-destructive focus-ring rounded" aria-label="Remove file">
            <X size={15} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-3 py-2.5 text-sm text-muted-fg transition-colors hover:bg-muted hover:text-foreground focus-ring cursor-pointer"
        >
          <Paperclip size={15} /> {label}
        </button>
      )}
      {hint && <p className="text-xs text-muted-fg">{hint}</p>}
    </div>
  );
}
